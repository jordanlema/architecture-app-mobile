<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = 'updatedAt';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'id',
        'email',
        'fullName',
        'password',
        'roles',
        'isActive',
        'mfaSecret',
        'pendingMfaSecret',
        'mfaEnabled',
        'createdById',
    ];

    protected $hidden = ['password', 'mfaSecret', 'pendingMfaSecret'];

    protected function casts(): array
    {
        return [
            'roles' => 'array',
            'isActive' => 'boolean',
            'mfaEnabled' => 'boolean',
            'createdAt' => 'immutable_datetime',
            'updatedAt' => 'immutable_datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(self::class, 'createdById');
    }

    public function isArchitect(): bool
    {
        return in_array('architect', $this->roles ?? [], true);
    }

    public function isResident(): bool
    {
        return in_array('resident', $this->roles ?? [], true);
    }
}
