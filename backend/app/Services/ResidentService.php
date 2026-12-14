<?php

namespace App\Services;

use App\Models\Project;
use App\Models\User;
use App\Support\Messages;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ResidentService
{
    public function create(User $owner, array $input): array
    {
        if (strlen($input['password']) > 72) {
            abort(400, Messages::RESIDENT_PASSWORD_TOO_LONG);
        }
        if (! $this->hasSecurePassword($input['password'])) {
            abort(400, Messages::RESIDENT_PASSWORD_POLICY);
        }
        if (User::query()->whereRaw('LOWER("email") = ?', [mb_strtolower($input['email'])])->exists()) {
            throw new ConflictHttpException(Messages::RESIDENT_DUPLICATE_EMAIL);
        }

        try {
            $resident = User::query()->create([
                'id' => (string) Str::uuid(),
                'fullName' => trim($input['fullName']),
                'email' => mb_strtolower(trim($input['email'])),
                'password' => Hash::make($input['password']),
                'roles' => ['resident'],
                'isActive' => true,
                'mfaEnabled' => false,
                'createdById' => $owner->id,
            ]);
        } catch (QueryException $exception) {
            if ($exception->getCode() === '23505') {
                throw new ConflictHttpException(Messages::RESIDENT_DUPLICATE_EMAIL);
            }
            throw $exception;
        }

        return $this->summary($resident);
    }

    public function list(User $owner): array
    {
        return User::query()
            ->where('createdById', $owner->id)
            ->whereJsonContains('roles', 'resident')
            ->orderBy('fullName')
            ->get()
            ->map(fn (User $resident) => $this->summary($resident))
            ->all();
    }

    public function available(User $owner): array
    {
        return User::query()
            ->where('createdById', $owner->id)
            ->where('isActive', true)
            ->whereJsonContains('roles', 'resident')
            ->orderBy('fullName')
            ->get(['id', 'fullName', 'email'])
            ->toArray();
    }

    public function show(User $owner, string $residentId): array
    {
        $resident = $this->findOwned($owner, $residentId);

        return ['id' => $resident->id, 'fullName' => $resident->fullName, 'email' => $resident->email];
    }

    public function assign(User $owner, string $projectId, string $residentId): void
    {
        $resident = $this->findOwned($owner, $residentId);
        $project = Project::query()->where('ownerId', $owner->id)->whereKey($projectId)->first();
        if (! $project) {
            throw new NotFoundHttpException(Messages::PROJECT_UNAVAILABLE);
        }

        $project->residentId = $resident->id;
        $project->save();
    }

    public function remove(User $owner, string $projectId): void
    {
        $project = Project::query()->where('ownerId', $owner->id)->whereKey($projectId)->first();
        if (! $project) {
            throw new NotFoundHttpException(Messages::PROJECT_UNAVAILABLE);
        }

        $project->residentId = null;
        $project->save();
    }

    private function findOwned(User $owner, string $residentId): User
    {
        $resident = User::query()
            ->where('createdById', $owner->id)
            ->where('isActive', true)
            ->whereJsonContains('roles', 'resident')
            ->whereKey($residentId)
            ->first();
        if (! $resident) {
            throw new NotFoundHttpException('No se encontró el residente.');
        }

        return $resident;
    }

    private function summary(User $resident): array
    {
        $projects = Project::query()
            ->where('residentId', $resident->id)
            ->get(['id', 'name'])
            ->map(fn (Project $project) => ['id' => $project->id, 'name' => $project->name])
            ->all();
        $lastProgressAt = DB::table('progress_reports')->where('authorId', $resident->id)->max('createdAt');

        return [
            'id' => $resident->id,
            'fullName' => $resident->fullName,
            'email' => $resident->email,
            'projects' => $projects,
            'lastProgressAt' => $lastProgressAt,
        ];
    }

    private function hasSecurePassword(string $password): bool
    {
        return strlen($password) >= 12
            && preg_match('/[A-Z]/', $password) === 1
            && preg_match('/[a-z]/', $password) === 1
            && preg_match('/\d/', $password) === 1
            && preg_match('/[^A-Za-z0-9]/', $password) === 1;
    }
}
