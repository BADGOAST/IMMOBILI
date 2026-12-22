<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

// Outils communs : format {success, data, meta}, erreurs, validation, numérotation, audit.
class Api
{
    public static function ok($data = null, ?array $meta = null, int $status = 200)
    {
        $body = ['success' => true, 'data' => $data];
        if ($meta !== null) {
            $body['meta'] = $meta;
        }
        return response()->json($body, $status);
    }

    public static function fail(string $code, string $message, int $status = 400, $fields = null): never
    {
        throw new HttpResponseException(response()->json(['success' => false, 'error' => [
            'code' => $code, 'message' => $message, 'fields' => $fields, 'requestId' => (string) str()->uuid(),
        ]], $status));
    }

    public static function validate(Request $request, array $rules): array
    {
        $v = Validator::make($request->all(), $rules);
        if ($v->fails()) {
            self::fail('VALIDATION_ERROR', $v->errors()->first(), 422, $v->errors()->toArray());
        }
        return $v->validated();
    }

    public static function find(string $model, string $id, bool $withTrashed = false)
    {
        $q = $model::query();
        if ($withTrashed && method_exists($model, 'bootSoftDeletes')) {
            $q->withTrashed();
        }
        return $q->find($id) ?? self::fail('NOT_FOUND', "Élément introuvable : $id", 404);
    }

    // Prochain identifiant : nextId('quotes', 'DEV-2026-') => DEV-2026-034 ; nextId('products', 'p') => p6
    public static function nextId(string $table, string $prefix, int $pad = 0): string
    {
        $max = DB::table($table)->where('id', 'like', $prefix.'%')->pluck('id')
            ->map(fn ($id) => (int) substr($id, strlen($prefix)))->max() ?? 0;
        return $prefix.str_pad((string) ($max + 1), $pad, '0', STR_PAD_LEFT);
    }

    public static function year(): string
    {
        return now()->format('Y');
    }

    public static function audit(Request $request, string $type, string $id, string $action, array $payload = []): void
    {
        AuditLog::create(['user_id' => $request->user()?->id, 'entity_type' => $type, 'entity_id' => $id, 'action' => $action, 'payload' => $payload]);
    }

    // Tri générique ?sort=champCamel&dir=asc|desc sur une liste de tableaux
    public static function sort($rows, Request $request, string $default = 'id', string $dir = 'asc')
    {
        $sort = $request->query('sort', $default);
        $desc = strtolower($request->query('dir', $dir)) === 'desc';
        $rows = collect($rows)->sortBy(fn ($r) => $r[$sort] ?? null, SORT_NATURAL | SORT_FLAG_CASE, $desc);
        return $rows->values();
    }
}
