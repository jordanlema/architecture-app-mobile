<?php

namespace App\Services;

use App\Models\User;
use App\Support\Messages;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AuthService
{
    public function __construct(private readonly MfaService $mfa)
    {
    }

    public function login(string $email, string $password, ?string $mfaCode): array
    {
        if (strlen($password) > 72) {
            throw new HttpException(401, Messages::INVALID_CREDENTIALS);
        }

        $user = User::query()->whereRaw('LOWER("email") = ?', [mb_strtolower(trim($email))])->first();
        if (! $user || ! $user->isActive || ! Hash::check($password, $user->password)) {
            throw new HttpException(401, Messages::INVALID_CREDENTIALS);
        }

        if ($user->mfaEnabled && ! $mfaCode) {
            return [
                'mfaRequired' => true,
                'challengeToken' => $this->mfa->createChallenge($user),
            ];
        }
        if ($user->mfaEnabled && ! $this->mfa->isCodeValid($user, $mfaCode ?? '')) {
            throw new HttpException(401, Messages::MFA_CODE_INVALID);
        }

        return $this->issueSession($user);
    }

    public function verifyMfa(string $challengeToken, string $code): array
    {
        return $this->issueSession($this->mfa->completeChallenge($challengeToken, $code));
    }

    public function issueSession(User $user): array
    {
        $ttl = (int) config('sanctum.expiration', 15);
        $token = $user->createToken('mobile', ['*'], now()->addMinutes($ttl));

        return [
            'token' => $token->plainTextToken,
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
                'fullName' => $user->fullName,
                'roles' => $user->roles,
            ],
        ];
    }
}
