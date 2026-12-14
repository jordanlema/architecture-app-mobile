<?php

namespace App\Services;

use App\Models\MfaChallenge;
use App\Models\User;
use App\Support\Messages;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class MfaService
{
    public function __construct(private readonly TotpService $totp)
    {
    }

    public function status(User $user): array
    {
        return ['enabled' => $user->mfaEnabled];
    }

    public function beginSetup(User $user): array
    {
        if ($user->mfaEnabled) {
            throw new HttpException(409, Messages::MFA_ALREADY_ENABLED);
        }

        $secret = $this->totp->generateSecret();
        $user->pendingMfaSecret = $this->totp->encryptSecret($secret, $this->encryptionKey());
        $user->save();

        return ['secret' => $secret, 'otpauthUri' => $this->totp->otpAuthUri($secret, $user->email)];
    }

    public function enable(User $user, string $code): void
    {
        if (! $user->pendingMfaSecret) {
            throw new HttpException(400, Messages::MFA_SETUP_REQUIRED);
        }

        $secret = $this->totp->decryptSecret($user->pendingMfaSecret, $this->encryptionKey());
        if (! $this->totp->verify($secret, $code)) {
            throw new HttpException(401, Messages::MFA_CODE_INVALID);
        }

        $user->mfaSecret = $user->pendingMfaSecret;
        $user->pendingMfaSecret = null;
        $user->mfaEnabled = true;
        $user->save();
    }

    public function disable(User $user, string $password, string $code): void
    {
        $validPassword = strlen($password) <= 72 && Hash::check($password, $user->password);
        $validCode = $user->mfaSecret && $this->verifyStoredCode($user->mfaSecret, $code);
        if (! $validPassword || ! $validCode) {
            throw new HttpException(401, Messages::INVALID_CREDENTIALS);
        }

        $user->mfaSecret = null;
        $user->pendingMfaSecret = null;
        $user->mfaEnabled = false;
        $user->save();
    }

    public function createChallenge(User $user): string
    {
        $token = bin2hex(random_bytes(32));
        MfaChallenge::create([
            'id' => (string) Str::uuid(),
            'tokenHash' => hash('sha256', $token),
            'userId' => $user->id,
            'expiresAt' => now()->addSeconds(300),
            'createdAt' => now(),
        ]);

        return $token;
    }

    public function isCodeValid(User $user, string $code): bool
    {
        return $user->mfaSecret !== null && $this->verifyStoredCode($user->mfaSecret, $code);
    }

    public function completeChallenge(string $token, string $code): User
    {
        $challenge = DB::transaction(function () use ($token): MfaChallenge {
            $challenge = MfaChallenge::query()
                ->where('tokenHash', hash('sha256', $token))
                ->where('expiresAt', '>', now())
                ->lockForUpdate()
                ->first();
            if (! $challenge) {
                throw new HttpException(401, Messages::UNAUTHORIZED);
            }

            $challenge->delete();

            return $challenge;
        });

        $user = User::query()->find($challenge->userId);
        if (! $user || ! $user->isActive || ! $user->mfaEnabled || ! $user->mfaSecret) {
            throw new HttpException(401, Messages::UNAUTHORIZED);
        }
        if (! $this->verifyStoredCode($user->mfaSecret, $code)) {
            throw new HttpException(401, Messages::MFA_CODE_INVALID);
        }

        return $user;
    }

    private function verifyStoredCode(string $encryptedSecret, string $code): bool
    {
        $secret = $this->totp->decryptSecret($encryptedSecret, $this->encryptionKey());

        return $this->totp->verify($secret, $code);
    }

    private function encryptionKey(): string
    {
        $key = base64_decode((string) config('security.mfa_encryption_key'), true);
        if ($key === false || strlen($key) !== 32) {
            throw new \RuntimeException('MFA_ENCRYPTION_KEY must be a base64-encoded 32-byte key.');
        }

        return $key;
    }
}
