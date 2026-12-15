<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\Project;
use App\Models\ProjectIncident;
use App\Models\User;
use App\Support\Messages;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ProjectService
{
    public function create(User $owner, array $input): array
    {
        $project = Project::query()->create([
            'id' => (string) Str::uuid(),
            ...$input,
            'ownerId' => $owner->id,
            'residentId' => null,
        ]);

        return ['id' => $project->id];
    }

    public function update(User $owner, string $projectId, array $input): void
    {
        DB::transaction(function () use ($owner, $projectId, $input): void {
            $project = Project::query()->where('ownerId', $owner->id)->where('status', '!=', 'archived')->whereKey($projectId)->lockForUpdate()->first();
            if (! $project) {
                throw new NotFoundHttpException(Messages::PROJECT_UNAVAILABLE);
            }

            $project->fill($input)->save();
        });
    }

    public function archive(User $owner, string $projectId): void
    {
        DB::transaction(function () use ($owner, $projectId): void {
            $project = $this->findOwnedProjectIncludingArchived($owner, $projectId);
            if ($project->status === 'archived') {
                return;
            }

            $project->archivedFromStatus = $project->status;
            $project->status = 'archived';
            $project->save();
        });
    }

    public function restore(User $owner, string $projectId): void
    {
        DB::transaction(function () use ($owner, $projectId): void {
            $project = $this->findOwnedProjectIncludingArchived($owner, $projectId);
            if ($project->status !== 'archived') {
                return;
            }

            $project->status = $project->archivedFromStatus ?: 'in_progress';
            $project->archivedFromStatus = null;
            $project->save();
        });
    }

    public function owned(User $owner): array
    {
        return $this->projectList(Project::query()->where('ownerId', $owner->id));
    }

    public function assigned(User $resident): array
    {
        return $this->projectList(Project::query()->where('residentId', $resident->id)->where('status', '!=', 'archived'));
    }

    public function detail(User $owner, string $projectId): array
    {
        $project = $this->findOwnedProject($owner, $projectId);
        $budget = Budget::query()->with('categories.items')->where('projectId', $project->id)->first();
        $items = $budget?->categories->flatMap(fn ($category) => $category->items) ?? collect();
        $total = $items->sum(fn ($item) => $this->itemTotal((float) $item->quantity, (float) $item->unitPrice));
        $startDate = $project->startDate->copy()->startOfDay();
        $approvedIncidents = ProjectIncident::query()->where('projectId', $project->id)->where('status', 'budgeted');
        $approvedAdditionalDays = (int) (clone $approvedIncidents)->sum('approvedAdditionalDays');
        $approvedAdditionalBudget = $this->approvedIncidentBudget($project);

        return [
            'id' => $project->id,
            'name' => $project->name,
            'location' => $project->location,
            'latitude' => $project->latitude,
            'longitude' => $project->longitude,
            'client' => $project->client,
            'status' => $project->status,
            'startDate' => $project->startDate->format('Y-m-d'),
            'durationDays' => $project->durationDays,
            'estimatedEndDate' => $startDate->addDays($project->durationDays - 1)->format('Y-m-d'),
            'approvedAdditionalDays' => $approvedAdditionalDays,
            'revisedDurationDays' => $project->durationDays + $approvedAdditionalDays,
            'revisedEstimatedEndDate' => $project->startDate->copy()->startOfDay()->addDays($project->durationDays + $approvedAdditionalDays - 1)->format('Y-m-d'),
            'revisedContractBudget' => round((float) $project->totalBudget + $approvedAdditionalBudget, 2),
            'totalBudget' => (float) $project->totalBudget,
            'createdAt' => $project->createdAt->toISOString(),
            'resident' => $project->resident ? [
                'id' => $project->resident->id,
                'fullName' => $project->resident->fullName,
                'email' => $project->resident->email,
            ] : null,
            'budget' => [
                'hasBudget' => $budget !== null,
                'total' => round($total, 2),
                'approvedIncidentAdditions' => round($approvedAdditionalBudget, 2),
            ],
        ];
    }

    public function overview(User $owner): array
    {
        return Project::query()
            ->with('resident')
            ->where('ownerId', $owner->id)
            ->where('status', '!=', 'archived')
            ->latest('createdAt')
            ->get()
            ->map(fn (Project $project) => $this->projectOverview($project))
            ->all();
    }

    public function findOwnedProject(User $owner, string $projectId): Project
    {
        $project = Project::query()->with('resident')->where('ownerId', $owner->id)->where('status', '!=', 'archived')->whereKey($projectId)->first();
        if (! $project) {
            throw new NotFoundHttpException(Messages::PROJECT_UNAVAILABLE);
        }

        return $project;
    }

    public function findForUser(User $user, string $projectId): Project
    {
        $query = Project::query()->where('status', '!=', 'archived')->whereKey($projectId);
        if ($user->isArchitect()) {
            $query->where('ownerId', $user->id);
        } elseif ($user->isResident()) {
            $query->where('residentId', $user->id);
        } else {
            throw new NotFoundHttpException(Messages::PROJECT_UNAVAILABLE);
        }

        return $query->first() ?? throw new NotFoundHttpException(Messages::PROJECT_UNAVAILABLE);
    }

    private function projectList(Builder $query): array
    {
        return $query->latest('createdAt')->get(['id', 'name', 'location', 'status'])->toArray();
    }

    private function findOwnedProjectIncludingArchived(User $owner, string $projectId): Project
    {
        $project = Project::query()->where('ownerId', $owner->id)->whereKey($projectId)->lockForUpdate()->first();
        if (! $project) {
            throw new NotFoundHttpException(Messages::PROJECT_UNAVAILABLE);
        }

        return $project;
    }

    private function projectOverview(Project $project): array
    {
        $latest = DB::table('progress_report_versions as versions')
            ->join('progress_reports as reports', 'reports.id', '=', 'versions.reportId')
            ->join('budget_items as items', 'items.id', '=', 'reports.budgetItemId')
            ->join('budget_categories as categories', 'categories.id', '=', 'items.categoryId')
            ->join('budgets', 'budgets.id', '=', 'categories.budgetId')
            ->where('reports.projectId', $project->id)
            ->where('versions.status', 'approved')
            ->whereRaw('versions."versionNumber" = (SELECT MAX(current."versionNumber") FROM progress_report_versions current WHERE current."reportId" = reports.id)')
            ->selectRaw('COALESCE(SUM(LEAST(versions.quantity, items.quantity) * items."unitPrice"), 0) AS value')
            ->selectRaw('MAX(versions."recordedAt") AS last_progress_at')
            ->first();
        $approvedAdditionalBudget = $this->approvedIncidentBudget($project);
        $budget = (float) $project->totalBudget + $approvedAdditionalBudget;
        $progress = $budget > 0 ? round(((float) $latest->value / $budget) * 100, 0) : 0;

        return [
            'projectId' => $project->id,
            'progressPercent' => min(100, max(0, $progress)),
            'resident' => $project->resident ? [
                'id' => $project->resident->id,
                'fullName' => $project->resident->fullName,
            ] : null,
            'lastProgressAt' => $latest->last_progress_at,
        ];
    }

    private function itemTotal(float $quantity, float $unitPrice): float
    {
        return round($quantity * $unitPrice, 2);
    }

    private function approvedIncidentBudget(Project $project): float
    {
        return ProjectIncident::query()->where('projectId', $project->id)->where('status', 'budgeted')
            ->get(['quantity', 'approvedUnitPrice'])
            ->sum(fn (ProjectIncident $incident) => $this->itemTotal((float) $incident->quantity, (float) $incident->approvedUnitPrice));
    }
}
