<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\BudgetCategory;
use App\Models\BudgetItem;
use App\Models\ProjectIncident;
use App\Models\ProjectIncidentPhoto;
use App\Models\User;
use App\Support\Messages;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class IncidentService
{
    public function __construct(private readonly ProjectService $projects)
    {
    }

    public function create(User $user, string $projectId, array $input, array $photos = []): array
    {
        $project = $this->projects->findForUser($user, $projectId);
        $unit = $this->normalizeUnit($input['unit']);
        if (! $this->isValidUnit($unit)) {
            abort(400, Messages::BUDGET_UNIT_INVALID);
        }
        if ($input['discoveredAt'] < $project->startDate->format('Y-m-d') || $input['discoveredAt'] > now()->toDateString()) {
            abort(400, 'La fecha del avance debe estar dentro del período de la obra.');
        }

        $incident = DB::transaction(function () use ($user, $project, $input, $unit, $photos): ProjectIncident {
            $incident = ProjectIncident::query()->create([
                'id' => (string) Str::uuid(),
                'projectId' => $project->id,
                'reportedById' => $user->id,
                'title' => trim($input['title']),
                'reason' => trim($input['reason']),
                'discoveredAt' => $input['discoveredAt'],
                'severity' => $input['severity'],
                'proposedCategory' => trim($input['proposedCategory']),
                'proposedDescription' => trim($input['proposedDescription']),
                'unit' => $unit,
                'quantity' => round((float) $input['quantity'], 4),
                'status' => 'reported',
                'reviewObservation' => null,
                'reviewedById' => null,
                'budgetItemId' => null,
                'createdAt' => now(),
                'reviewedAt' => null,
            ]);
            foreach ($photos as $index => $photo) {
                if (! $photo instanceof UploadedFile) {
                    continue;
                }
                ProjectIncidentPhoto::query()->create([
                    'id' => (string) Str::uuid(),
                    'mimeType' => $photo->getMimeType(),
                    'data' => file_get_contents($photo->getRealPath()),
                    'displayOrder' => $index,
                    'incidentId' => $incident->id,
                ]);
            }
            return $incident->load(['reporter', 'reviewer', 'budgetItem', 'photos']);
        });

        return $this->serialize($incident);
    }

    public function list(User $user, string $projectId): array
    {
        $project = $this->projects->findForUser($user, $projectId);
        return ProjectIncident::query()
            ->with(['reporter', 'reviewer', 'budgetItem', 'photos'])
            ->where('projectId', $project->id)
            ->latest('createdAt')
            ->get()
            ->map(fn (ProjectIncident $incident) => $this->serialize($incident))
            ->all();
    }

    public function review(User $user, string $projectId, string $incidentId, array $input): array
    {
        $project = $this->projects->findOwnedProject($user, $projectId);
        if ($input['decision'] === 'reject' && trim($input['observation'] ?? '') === '') {
            abort(400, Messages::INCIDENT_REVIEW_REQUIRED);
        }

        $incident = DB::transaction(function () use ($project, $user, $incidentId, $input): ProjectIncident {
            $current = ProjectIncident::query()->where('projectId', $project->id)->whereKey($incidentId)->lockForUpdate()->first();
            if (! $current) {
                throw new NotFoundHttpException(Messages::INCIDENT_NOT_FOUND);
            }
            if ($current->status !== 'reported') {
                throw new ConflictHttpException(Messages::INCIDENT_ALREADY_REVIEWED);
            }
            $current->reviewedById = $user->id;
            $current->reviewedAt = now();
            $current->reviewObservation = trim($input['observation'] ?? '') ?: null;
            $current->status = $input['decision'] === 'approve' ? 'budgeted' : 'rejected';
            if ($input['decision'] === 'approve') {
                $unitPrice = $input['unitPrice'] ?? null;
                $current->approvedAdditionalDays = (int) ($input['additionalDays'] ?? 0);
                $current->approvedUnitPrice = $unitPrice;
                $current->budgetItemId = $this->addApprovedItem($project->id, $current, $unitPrice);
            }
            $current->save();

            return $current->load(['reporter', 'reviewer', 'budgetItem', 'photos']);
        });

        return $this->serialize($incident);
    }

    private function addApprovedItem(string $projectId, ProjectIncident $incident, ?float $unitPrice): string
    {
        if ($unitPrice === null) {
            abort(400, Messages::INCIDENT_PRICE_REQUIRED);
        }
        $budget = Budget::query()->where('projectId', $projectId)->lockForUpdate()->first();
        if (! $budget) {
            throw new ConflictHttpException(Messages::INCIDENT_BUDGET_REQUIRED);
        }
        $category = BudgetCategory::query()->where('budgetId', $budget->id)->get()
            ->first(fn (BudgetCategory $candidate) => mb_strtolower(trim($candidate->name)) === mb_strtolower(trim($incident->proposedCategory)));
        $category ??= BudgetCategory::query()->create([
            'id' => (string) Str::uuid(),
            'name' => trim($incident->proposedCategory),
            'displayOrder' => BudgetCategory::query()->where('budgetId', $budget->id)->count(),
            'budgetId' => $budget->id,
        ]);
        $item = BudgetItem::query()->create([
            'id' => (string) Str::uuid(),
            'code' => null,
            'description' => trim($incident->proposedDescription),
            'unit' => $incident->unit,
            'quantity' => $incident->quantity,
            'unitPrice' => round($unitPrice, 4),
            'displayOrder' => BudgetItem::query()->where('categoryId', $category->id)->count(),
            'categoryId' => $category->id,
        ]);

        return $item->id;
    }

    private function serialize(ProjectIncident $incident): array
    {
        return [
            'id' => $incident->id,
            'title' => $incident->title,
            'reason' => $incident->reason,
            'discoveredAt' => $incident->discoveredAt->format('Y-m-d'),
            'severity' => $incident->severity,
            'proposedCategory' => $incident->proposedCategory,
            'proposedDescription' => $incident->proposedDescription,
            'unit' => $incident->unit,
            'quantity' => $incident->quantity,
            'status' => $incident->status,
            'reviewObservation' => $incident->reviewObservation,
            'reportedBy' => $incident->reporter ? ['id' => $incident->reporter->id, 'fullName' => $incident->reporter->fullName] : null,
            'reviewedBy' => $incident->reviewer ? ['id' => $incident->reviewer->id, 'fullName' => $incident->reviewer->fullName] : null,
            'budgetItemId' => $incident->budgetItemId,
            'approvedAdditionalDays' => (int) $incident->approvedAdditionalDays,
            'photos' => $incident->photos->map(fn (ProjectIncidentPhoto $photo): array => [
                'id' => $photo->id,
                'url' => '/projects/'.$incident->projectId.'/incidents/'.$incident->id.'/photos/'.$photo->id,
            ])->all(),
            'createdAt' => $incident->createdAt->toISOString(),
            'reviewedAt' => $incident->reviewedAt?->toISOString(),
        ];
    }

    public function photo(User $user, string $projectId, string $incidentId, string $photoId): ProjectIncidentPhoto
    {
        $project = $this->projects->findForUser($user, $projectId);
        $photo = ProjectIncidentPhoto::query()->whereKey($photoId)->where('incidentId', $incidentId)->first();
        if (! $photo || ! ProjectIncident::query()->whereKey($incidentId)->where('projectId', $project->id)->exists()) {
            throw new NotFoundHttpException('No se encontró la fotografía.');
        }
        return $photo;
    }

    private function normalizeUnit(string $unit): string
    {
        $normalized = mb_strtolower(trim($unit));
        return ['m²' => 'm2', 'm³' => 'm3', 'unidad' => 'und', 'unidades' => 'und'][$normalized] ?? $normalized;
    }

    private function isValidUnit(string $unit): bool
    {
        return in_array($unit, ['u', 'un', 'und', 'unidad', 'm', 'm2', 'm3', 'kg', 'g', 'lb', 'qq', 'ton', 'l', 'lt', 'gal', 'saco', 'h', 'hr', 'jornal', 'dia', 'mes', 'punto', 'viaje', 'global'], true);
    }
}
