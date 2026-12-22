<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Api;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

// Jeton d'accès Sanctum (15 min, en mémoire côté React) + jeton de rafraîchissement
// dans un cookie HttpOnly (7 jours, 30 avec « Se souvenir de moi »), renouvelé à chaque usage.
class AuthController extends Controller
{
    private const COOKIE = 'sommeil_refresh';

    private function issue(Request $request, User $user, bool $remember, int $status = 200, array $extra = [])
    {
        $access = $user->createToken('access', ['api'], now()->addMinutes(15))->plainTextToken;
        $days = $remember ? 30 : 7;
        $refresh = $user->createToken('refresh', ['refresh'], now()->addDays($days))->plainTextToken;

        return Api::ok(array_merge(['accessToken' => $access], $extra), null, $status)
            ->cookie(self::COOKIE, $refresh, $days * 24 * 60, '/api/v1/auth', null, $request->secure(), true, false, 'lax');
    }

    public function login(Request $request)
    {
        $data = Api::validate($request, ['email' => 'required|email|max:180', 'password' => 'required|string', 'rememberMe' => 'boolean']);
        $user = User::where('email', $data['email'])->first();
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            Api::fail('INVALID_CREDENTIALS', 'Email ou mot de passe incorrect.', 401);
        }
        if (! $user->is_active) {
            Api::fail('ACCOUNT_DISABLED', 'Ce compte est désactivé.', 403);
        }
        return $this->issue($request, $user, (bool) ($data['rememberMe'] ?? false), 200, ['user' => $user->toApi()]);
    }

    public function refresh(Request $request)
    {
        $token = PersonalAccessToken::findToken((string) $request->cookie(self::COOKIE));
        if (! $token || ! $token->can('refresh') || ($token->expires_at && $token->expires_at->isPast()) || ! $token->tokenable?->is_active) {
            return response()->json(['success' => false, 'error' => ['code' => 'REFRESH_INVALID', 'message' => 'Session expirée, reconnectez-vous.', 'fields' => null]], 401)
                ->withoutCookie(self::COOKIE, '/api/v1/auth');
        }
        $user = $token->tokenable;
        $remember = $token->expires_at && $token->created_at->diffInDays($token->expires_at) > 7;
        $token->delete(); // rotation : un jeton de rafraîchissement ne sert qu'une fois
        return $this->issue($request, $user, $remember, 200, ['user' => $user->toApi()]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        PersonalAccessToken::findToken((string) $request->cookie(self::COOKIE))?->delete();
        return Api::ok(['loggedOut' => true])->withoutCookie(self::COOKIE, '/api/v1/auth');
    }

    public function me(Request $request)
    {
        return Api::ok($request->user()->toApi(true));
    }

    public function forgotPassword(Request $request)
    {
        $data = Api::validate($request, ['email' => 'required|email']);
        if ($user = User::where('email', $data['email'])->first()) {
            $token = Str::random(48);
            DB::table('password_reset_tokens')->updateOrInsert(['email' => $user->email], ['token' => Hash::make($token), 'created_at' => now()]);
            // Pas de serveur mail pour l'instant : le lien est écrit dans storage/logs/laravel.log
            Log::info("Réinitialisation du mot de passe de {$user->email} : jeton $token (valable 30 min)");
        }
        return Api::ok(['sent' => true, 'message' => 'Si le compte existe, un email a été envoyé.']);
    }

    public function resetPassword(Request $request)
    {
        $data = Api::validate($request, ['email' => 'required|email', 'token' => 'required|string', 'newPassword' => 'required|string|min:8']);
        $row = DB::table('password_reset_tokens')->where('email', $data['email'])->first();
        if (! $row || ! Hash::check($data['token'], $row->token) || now()->subMinutes(30)->gt($row->created_at)) {
            Api::fail('RESET_TOKEN_INVALID', 'Lien invalide ou expiré.', 422);
        }
        $user = User::where('email', $data['email'])->firstOrFail();
        $user->update(['password' => $data['newPassword']]);
        $user->tokens()->delete(); // déconnecte toutes les sessions
        DB::table('password_reset_tokens')->where('email', $data['email'])->delete();
        return Api::ok(['updated' => true]);
    }
}
