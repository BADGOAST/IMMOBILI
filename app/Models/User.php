<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'initials', 'role', 'is_active'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    // Droits par rôle, renvoyés par GET /api/v1/auth/me
    public const PERMISSIONS = [
        'admin' => ['*'],
        'atelier' => ['catalogue:read', 'bom:write', 'stock:read', 'stock:write', 'of:write', 'ba:read', 'deliveries:close'],
        'commercial' => ['catalogue:read', 'stock:read', 'quotes:write', 'orders:read', 'invoices:read', 'invoices:write'],
        'achats' => ['catalogue:read', 'materials:write', 'stock:read', 'stock:write', 'ba:write'],
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    public function toApi(bool $withPermissions = false): array
    {
        $data = ['id' => $this->id, 'name' => $this->name, 'email' => $this->email, 'role' => $this->role, 'initials' => $this->initials];
        if ($withPermissions) {
            $data['permissions'] = self::PERMISSIONS[$this->role] ?? [];
        }
        return $data;
    }
}
