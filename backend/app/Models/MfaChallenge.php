<?php

namespace App\Models;

class MfaChallenge extends UuidModel
{
    protected $table = 'mfa_challenges';

    protected function casts(): array
    {
        return ['expiresAt' => 'immutable_datetime'];
    }
}
