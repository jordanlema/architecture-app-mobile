<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class CreateInitialArchitect extends Command
{
    protected $signature = 'app:create-initial-architect';

    protected $description = 'Creates the first architect account from bootstrap environment values';

    public function handle(): int
    {
        if (User::query()->whereJsonContains('roles', 'architect')->exists()) {
            return self::SUCCESS;
        }

        $email = mb_strtolower(trim((string) config('bootstrap.architect_email')));
        $name = trim((string) config('bootstrap.architect_name'));
        $password = (string) config('bootstrap.architect_password');
        if ($email === '' || $name === '' || ! $this->isSecurePassword($password)) {
            $this->components->error('Define credenciales iniciales seguras para el arquitecto.');
            return self::FAILURE;
        }
        if (User::query()->whereRaw('LOWER("email") = ?', [$email])->exists()) {
            $this->components->error('Ese correo ya tiene una cuenta.');
            return self::FAILURE;
        }

        User::query()->create([
            'id' => (string) Str::uuid(), 'email' => $email, 'fullName' => $name,
            'password' => Hash::make($password), 'roles' => ['architect'], 'isActive' => true,
            'mfaEnabled' => false, 'createdById' => null,
        ]);
        $this->components->info('Cuenta arquitecto inicial creada.');
        return self::SUCCESS;
    }

    private function isSecurePassword(string $password): bool
    {
        return strlen($password) <= 72 && strlen($password) >= 12
            && preg_match('/[A-Z]/', $password) === 1
            && preg_match('/[a-z]/', $password) === 1
            && preg_match('/\d/', $password) === 1
            && preg_match('/[^A-Za-z\d]/', $password) === 1;
    }
}
