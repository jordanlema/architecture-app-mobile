<?php

return [
    'mfa_encryption_key' => env('MFA_ENCRYPTION_KEY'),
    'token_ttl_minutes' => (int) env('TOKEN_TTL_MINUTES', 15),
];
