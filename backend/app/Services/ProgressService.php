<?php

namespace App\Services;

use App\Models\BudgetCategory;
use App\Models\BudgetItem;
use App\Models\ProgressPhoto;
use App\Models\ProgressReport;
use App\Models\ProgressReportVersion;
use App\Models\ProgressReview;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ProgressService
{
    private const PHOTO_LIMIT = 6;
    private const PHOTO_BYTES = 5 * 1024 * 1024;
    private const ACTIVE_STATUSES = ['pending', 'approved'];

    public function create(Project $project, User $author, ?string $key, array $data, array $files): void
    {
        if (! $key) {
            $this->invalid('id', 'No se recibió la clave única de la planilla.');
        }
        if ($key !== ($data['id'] ?? null)) {
            $this->invalid('id', 'La clave única no coincide con el identificador de la planilla.');
        }
        $this->validatePhotos($files);
        $hash = $this->payloadHash($data, $files);
        $existing = ProgressReport::with(['project', 'author'])->find($data['id']);
        if ($existing) {
            $this->assertIdempotent($existing, $project->id, $author->id, $hash);
            return;
        }

        try {
            DB::transaction(function () use ($project, $author, $data, $files, $hash): void {
                $item = $this->lockItem($project->id, $data['budgetItemId']);
                $this->assertQuantity($item, (float) $data['quantity']);
                $report = ProgressReport::create([
                    'id' => $data['id'], 'payloadHash' => $hash, 'projectId' => $project->id,
                    'budgetItemId' => $item->id, 'authorId' => $author->id, 'createdAt' => now(),
                ]);
                $version = $this->newVersion($report, $author, $data, 1);
                $this->savePhotos($version, $files);
            });
        } catch (QueryException $error) {
            $concurrent = ProgressReport::find($data['id']);
            if (! $concurrent) {
                throw $error;
            }
            $this->assertIdempotent($concurrent, $project->id, $author->id, $hash);
        }
    }

    public function update(Project $project, string $reportId, User $author, array $data, array $files): void
    {
        $this->validatePhotos($files);
        DB::transaction(function () use ($project, $reportId, $author, $data, $files): void {
            [$report, $previous] = $this->lockReport($project->id, $reportId);
            $this->assertAuthor($report, $author);
            if ($previous->status !== 'returned') {
                throw new ConflictHttpException('Solo se puede corregir una planilla devuelta.');
            }
            $version = $this->newCorrection($report, $previous, $author, $data, $files, null);
            $this->saveReview($report, $version, $author, 'corrected', null);
        });
    }

    public function rectify(Project $project, string $reportId, User $author, array $data, array $files): void
    {
        $this->validatePhotos($files);
        DB::transaction(function () use ($project, $reportId, $author, $data, $files): void {
            [$report, $previous] = $this->lockReport($project->id, $reportId);
            $this->assertAuthor($report, $author);
            if ($previous->status !== 'approved') {
                throw new ConflictHttpException('Solo se puede rectificar una planilla aprobada.');
            }
            $reason = trim($data['reason']);
            $version = $this->newCorrection($report, $previous, $author, $data, $files, $reason);
            $this->saveReview($report, $version, $author, 'rectification_requested', $reason);
        });
    }

    public function review(Project $project, string $reportId, User $reviewer, array $data): void
    {
        if ($data['decision'] === 'returned' && trim($data['observation'] ?? '') === '') {
            $this->invalid('observation', 'Escribe una observación para devolver la planilla.');
        }
        DB::transaction(function () use ($project, $reportId, $reviewer, $data): void {
            [$report, $version] = $this->lockReport($project->id, $reportId);
            if ($version->status !== 'pending') {
                throw new ConflictHttpException('Solo se pueden revisar planillas pendientes de revisión.');
            }
            $version->status = $data['decision'];
            $version->observation = trim($data['observation'] ?? '') ?: null;
            $version->reviewedById = $reviewer->id;
            $version->reviewedAt = now();
            $version->save();
            $this->saveReview($report, $version, $reviewer, $data['decision'], $version->observation);
        });
    }

    public function deactivate(Project $project, string $reportId, User $author): void
    {
        DB::transaction(function () use ($project, $reportId, $author): void {
            [$report, $version] = $this->lockReport($project->id, $reportId);
            $this->assertAuthor($report, $author);
            if (! in_array($version->status, ['pending', 'returned'], true)) {
                throw new ConflictHttpException('Solo se puede corregir una planilla devuelta.');
            }
            $version->status = 'voided';
            $version->reviewedById = $author->id;
            $version->reviewedAt = now();
            $version->save();
            $this->saveReview($report, $version, $author, 'voided', 'Anulado por la persona autora.');
        });
    }

    public function list(Project $project, User $user, array $filters): array
    {
        $from = $filters['from'] ?? null;
        $to = $filters['to'] ?? null;
        if ($from && $to && $from > $to) {
            $this->invalid('to', 'El rango de fechas no es válido.');
        }
        $query = $this->currentReports($project->id)->where('currentVersion.status', '!=', 'voided');
        $this->applyFilters($query, $user, $filters);
        $total = (clone $query)->count('progress_reports.id');
        $reports = $query->orderByDesc('currentVersion.recordedAt')
            ->skip(((int) ($filters['page'] ?? 1) - 1) * (int) ($filters['limit'] ?? 20))
            ->take((int) ($filters['limit'] ?? 20))->get();
        return ['data' => $reports->map(fn (ProgressReport $report) => $this->entry($report, $project->id))->all(),
            'metadata' => ['page' => (int) ($filters['page'] ?? 1), 'totalPages' => (int) ceil($total / (int) ($filters['limit'] ?? 20))]];
    }

    public function show(Project $project, string $reportId): array
    {
        $report = ProgressReport::with(['author', 'budgetItem', 'versions.photos'])
            ->where('projectId', $project->id)->find($reportId);
        if (! $report || $report->versions->isEmpty()) {
            throw new NotFoundHttpException('No se encontró la planilla.');
        }
        return $this->entry($report, $project->id);
    }

    public function history(Project $project, string $reportId): array
    {
        $entry = $this->show($project, $reportId);
        $versions = ProgressReportVersion::with(['author', 'photos'])->where('reportId', $reportId)->orderBy('versionNumber')->get();
        $reviews = ProgressReview::with(['reviewer', 'version.author'])->where('reportId', $reportId)->orderBy('createdAt')->get();
        $entry['versions'] = $versions->map(fn (ProgressReportVersion $version) => [
            'version' => $version->versionNumber, 'quantity' => (float) $version->quantity,
            'recordedAt' => $version->recordedAt->toISOString(), 'notes' => $version->notes,
            'status' => $version->status, 'observation' => $version->observation, 'changeReason' => $version->changeReason,
            'createdBy' => ['id' => $version->author->id, 'fullName' => $version->author->fullName],
            'photos' => $version->photos->map(fn (ProgressPhoto $photo) => ['id' => $photo->id, 'url' => "/projects/{$project->id}/progress/{$reportId}/photos/{$photo->id}"])->all(),
            'createdAt' => $version->createdAt->toISOString(),
        ])->all();
        $entry['reviews'] = $reviews->map(fn (ProgressReview $review) => [
            'action' => $review->action, 'version' => $review->version->versionNumber, 'observation' => $review->observation,
            'createdBy' => ['id' => $review->version->author->id, 'fullName' => $review->version->author->fullName],
            'reviewer' => ['id' => $review->reviewer->id, 'fullName' => $review->reviewer->fullName], 'createdAt' => $review->createdAt->toISOString(),
        ])->all();
        return $entry;
    }

    public function photo(Project $project, string $reportId, string $photoId): ProgressPhoto
    {
        $photo = ProgressPhoto::with('version.report')->whereKey($photoId)->first();
        if (! $photo || $photo->version->report->projectId !== $project->id || $photo->version->reportId !== $reportId) {
            throw new NotFoundHttpException('No se encontró la fotografía.');
        }
        return $photo;
    }

    public function summary(Project $project): array
    {
        $categories = BudgetCategory::with(['items', 'budget'])->whereHas('budget', fn (Builder $q) => $q->where('projectId', $project->id))->orderBy('displayOrder')->get();
        $reports = $this->currentReports($project->id)->get();
        $approved = $this->quantityByItem($reports, ['approved']);
        $claimed = $this->quantityByItem($reports, ['pending', 'approved']);
        return ['project' => ['name' => $project->name, 'location' => $project->location,
            'latitude' => $project->latitude === null ? null : (float) $project->latitude,
            'longitude' => $project->longitude === null ? null : (float) $project->longitude,
            'startDate' => $project->startDate->format('Y-m-d')],
            'categories' => $categories->map(fn (BudgetCategory $category) => $this->summaryCategory($category, $approved, $claimed))->all()];
    }

    public function budgetItems(Project $project): array
    {
        $reports = $this->currentReports($project->id)->get();
        $claimed = $this->quantityByItem($reports, self::ACTIVE_STATUSES);
        return BudgetItem::with('category')->whereHas('category.budget', fn (Builder $q) => $q->where('projectId', $project->id))->orderBy('displayOrder')->get()->map(fn (BudgetItem $item) => [
            'id' => $item->id, 'code' => $item->code, 'description' => $item->description, 'unit' => $item->unit,
            'remainingQuantity' => round(max(0, (float) $item->quantity - ($claimed[$item->id] ?? 0)), 4),
        ])->all();
    }

    public function filterOptions(Project $project, User $user): array
    {
        $categories = BudgetCategory::with('items')->whereHas('budget', fn (Builder $q) => $q->where('projectId', $project->id))->orderBy('displayOrder')->get();
        $data = ['categories' => $categories->map(fn ($category) => ['id' => $category->id, 'name' => $category->name])->all(),
            'budgetItems' => $categories->flatMap(fn ($category) => $category->items->map(fn ($item) => ['id' => $item->id, 'categoryId' => $category->id, 'description' => $item->description]))->all()];
        if ($user->isArchitect()) {
            $data['authors'] = $this->currentReports($project->id)->get()->map(fn ($report) => ['id' => $report->author->id, 'fullName' => $report->author->fullName])->unique('id')->values()->all();
        }
        return $data;
    }

    public function financialSummary(Project $project): array
    {
        $categories = BudgetCategory::with('items')->whereHas('budget', fn (Builder $q) => $q->where('projectId', $project->id))->orderBy('displayOrder')->get();
        $approved = $this->quantityByItem($this->currentReports($project->id)->get(), ['approved']);
        $rows = $categories->map(function (BudgetCategory $category) use ($approved): array {
            $budgeted = round($category->items->sum(fn ($item) => round((float) $item->quantity * (float) $item->unitPrice, 2)), 2);
            $executed = round($category->items->sum(fn ($item) => round(($approved[$item->id] ?? 0) * (float) $item->unitPrice, 2)), 2);
            return ['id' => $category->id, 'name' => $category->name, 'budgetedAmount' => $budgeted, 'executedAmount' => $executed, 'executedPercent' => $this->percent($executed, $budgeted)];
        });
        $budgeted = round($rows->sum('budgetedAmount'), 2);
        $executed = round($rows->sum('executedAmount'), 2);
        return ['budgetedAmount' => $budgeted, 'executedAmount' => $executed, 'executedPercent' => $this->percent($executed, $budgeted), 'categories' => $rows->all()];
    }

    public function residentActivity(User $user, string $residentId, int $page, int $limit): array
    {
        $resident = User::with('creator')->whereKey($residentId)->whereJsonContains('roles', 'resident')->first();
        $canView = $resident && (($user->isResident() && $resident->id === $user->id)
            || ($user->isArchitect() && $resident->createdById === $user->id));
        if (! $canView) {
            throw new NotFoundHttpException('No se encontró la persona residente.');
        }
        $query = ProgressReview::with(['report.project', 'report.budgetItem', 'version'])
            ->where('reviewerId', $residentId)->orderByDesc('createdAt');
        $total = (clone $query)->count();
        $data = $query->skip(($page - 1) * $limit)->take($limit)->get()->filter(fn ($review) => $review->version)->map(fn ($review) => [
            'id' => $review->report->id,
            'project' => ['id' => $review->report->project->id, 'name' => $review->report->project->name],
            'budgetItem' => ['id' => $review->report->budgetItem->id, 'description' => $review->report->budgetItem->description, 'unit' => $review->report->budgetItem->unit],
            'quantity' => (float) $review->version->quantity, 'recordedAt' => $review->version->recordedAt->toISOString(),
            'notes' => $review->version->notes, 'action' => $review->action, 'reviewedAt' => $review->createdAt->toISOString(),
        ])->values()->all();
        return ['data' => $data, 'metadata' => ['page' => $page, 'totalPages' => (int) ceil($total / $limit)]];
    }

    private function newCorrection(ProgressReport $report, ProgressReportVersion $previous, User $author, array $data, array $files, ?string $reason): ProgressReportVersion
    {
        $item = $this->lockItem($report->projectId, $report->budgetItemId);
        $quantity = (float) ($data['quantity'] ?? $previous->quantity);
        $this->assertQuantity($item, $quantity, $report->id);
        $removed = $data['removedPhotoIds'] ?? [];
        $available = $previous->photos()->pluck('id')->all();
        if (array_diff($removed, $available)) {
            $this->invalid('removedPhotoIds', 'La fotografía seleccionada no es válida.');
        }
        $retained = $previous->photos()->whereNotIn('id', $removed)->get();
        if ($retained->count() + count($files) > self::PHOTO_LIMIT) {
            $this->invalid('photos', 'Una planilla puede tener hasta seis fotografías.');
        }
        $version = $this->newVersion($report, $author, $data, $previous->versionNumber + 1, $previous, $reason, $quantity);
        foreach ($retained as $photo) {
            ProgressPhoto::create(['id' => (string) Str::uuid(), 'mimeType' => $photo->mimeType, 'data' => $photo->data, 'displayOrder' => $version->photos()->count(), 'versionId' => $version->id]);
        }
        $this->savePhotos($version, $files);
        return $version;
    }

    private function newVersion(ProgressReport $report, User $author, array $data, int $number, ?ProgressReportVersion $previous = null, ?string $reason = null, ?float $quantity = null): ProgressReportVersion
    {
        $recordedAt = $data['recordedAt'] ?? $previous?->recordedAt ?? now();
        $projectStart = $report->project()->value('startDate');
        if (strtotime((string) $recordedAt) > time() || strtotime((string) $recordedAt) < strtotime((string) $projectStart)) {
            $this->invalid('recordedAt', 'La fecha del avance debe estar dentro del período de la obra.');
        }
        return ProgressReportVersion::create([
            'id' => (string) Str::uuid(), 'versionNumber' => $number, 'quantity' => round($quantity ?? (float) ($data['quantity'] ?? 0), 4),
            'recordedAt' => $recordedAt, 'notes' => array_key_exists('notes', $data) ? (trim($data['notes'] ?? '') ?: null) : $previous?->notes,
            'latitude' => $previous?->latitude ?? ($data['latitude'] ?? null), 'longitude' => $previous?->longitude ?? ($data['longitude'] ?? null),
            'status' => 'pending', 'observation' => null, 'changeReason' => $reason,
            'reviewedById' => null, 'createdById' => $author->id, 'reviewedAt' => null, 'reportId' => $report->id, 'createdAt' => now(),
        ]);
    }

    private function savePhotos(ProgressReportVersion $version, array $files): void
    {
        foreach ($files as $index => $file) {
            ProgressPhoto::create(['id' => (string) Str::uuid(), 'mimeType' => $file->getMimeType(), 'data' => file_get_contents($file->getRealPath()), 'displayOrder' => $index + $version->photos()->count(), 'versionId' => $version->id]);
        }
    }

    private function validatePhotos(array $files): void
    {
        if (count($files) > self::PHOTO_LIMIT) {
            $this->invalid('photos', 'Una planilla puede tener hasta seis fotografías.');
        }
        foreach ($files as $file) {
            if (! in_array($file->getMimeType(), ['image/jpeg', 'image/png', 'image/webp'], true) || $file->getSize() > self::PHOTO_BYTES) {
                $this->invalid('photos', 'Solo se permiten fotografías JPG, PNG o WEBP.');
            }
        }
    }

    private function lockItem(string $projectId, string $itemId): BudgetItem
    {
        $item = BudgetItem::whereKey($itemId)->whereHas('category.budget', fn (Builder $q) => $q->where('projectId', $projectId))->lockForUpdate()->first();
        if (! $item) {
            throw new NotFoundHttpException('No se encontró el rubro de presupuesto.');
        }
        return $item;
    }

    private function assertQuantity(BudgetItem $item, float $quantity, ?string $exceptReport = null): void
    {
        $reports = $this->currentReports($item->category()->first()->budget()->value('projectId'))->where('budgetItemId', $item->id)->get();
        $reserved = $reports->sum(function (ProgressReport $report) use ($exceptReport): float {
            if ($report->id === $exceptReport) {
                return 0;
            }
            $version = $report->versions->sortByDesc('versionNumber')->first();
            return $version && in_array($version->status, self::ACTIVE_STATUSES, true) ? (float) $version->quantity : 0;
        });
        if (round($quantity, 4) > round((float) $item->quantity - $reserved, 4)) {
            $this->invalid('quantity', 'La cantidad supera el saldo planificado del rubro.');
        }
    }

    private function lockReport(string $projectId, string $reportId): array
    {
        $report = ProgressReport::where('projectId', $projectId)->whereKey($reportId)->lockForUpdate()->first();
        if (! $report) {
            throw new NotFoundHttpException('No se encontró la planilla.');
        }
        $report->load(['author', 'budgetItem', 'project']);
        $version = $report->versions()->lockForUpdate()->first();
        if (! $version) {
            throw new NotFoundHttpException('No se encontró la planilla.');
        }
        return [$report, $version];
    }

    private function assertAuthor(ProgressReport $report, User $author): void
    {
        if ($report->authorId !== $author->id) {
            abort(403, 'Solo la persona autora puede corregir esta planilla.');
        }
    }

    private function assertIdempotent(ProgressReport $report, string $projectId, string $authorId, string $hash): void
    {
        if ($report->projectId !== $projectId || $report->authorId !== $authorId || $report->payloadHash !== $hash) {
            throw new ConflictHttpException('El identificador de la planilla ya se usó con otros datos.');
        }
    }

    private function saveReview(ProgressReport $report, ProgressReportVersion $version, User $reviewer, string $action, ?string $observation): void
    {
        ProgressReview::create(['id' => (string) Str::uuid(), 'action' => $action, 'observation' => $observation, 'reportId' => $report->id, 'versionId' => $version->id, 'reviewerId' => $reviewer->id, 'createdAt' => now()]);
    }

    private function payloadHash(array $data, array $files): string
    {
        $canonical = [
            'id' => $data['id'], 'budgetItemId' => $data['budgetItemId'], 'quantity' => (float) $data['quantity'],
            'recordedAt' => $data['recordedAt'], 'notes' => $data['notes'] ?? null,
            'latitude' => isset($data['latitude']) ? (float) $data['latitude'] : null,
            'longitude' => isset($data['longitude']) ? (float) $data['longitude'] : null,
        ];
        $context = hash_init('sha256');
        hash_update($context, json_encode($canonical, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        foreach ($files as $file) {
            hash_update($context, $file->getMimeType());
            hash_update_file($context, $file->getRealPath());
        }
        return hash_final($context);
    }

    private function currentReports(string $projectId): Builder
    {
        $latest = DB::table('progress_report_versions')->select('reportId')->selectRaw('MAX("versionNumber") AS "versionNumber"')->groupBy('reportId');
        return ProgressReport::query()->select('progress_reports.*')->joinSub($latest, 'latestVersions', fn ($join) => $join->on('latestVersions.reportId', '=', 'progress_reports.id'))
            ->join('progress_report_versions as currentVersion', fn ($join) => $join->on('currentVersion.reportId', '=', 'progress_reports.id')->on('currentVersion.versionNumber', '=', 'latestVersions.versionNumber'))
            ->with(['author', 'budgetItem', 'versions.photos'])->where('progress_reports.projectId', $projectId);
    }

    private function applyFilters(Builder $query, User $user, array $filters): void
    {
        $query->when($filters['budgetItemId'] ?? null, fn (Builder $q, $value) => $q->where('budgetItemId', $value))
            ->when($filters['categoryId'] ?? null, fn (Builder $q, $value) => $q->whereHas('budgetItem.category', fn (Builder $category) => $category->whereKey($value)))
            ->when(($filters['recordedById'] ?? null) && $user->isArchitect(), fn (Builder $q) => $q->where('authorId', $filters['recordedById']))
            ->when($filters['from'] ?? null, fn (Builder $q, $value) => $q->whereRaw('DATE("currentVersion"."recordedAt" AT TIME ZONE \'America/Guayaquil\') >= ?', [$value]))
            ->when($filters['to'] ?? null, fn (Builder $q, $value) => $q->whereRaw('DATE("currentVersion"."recordedAt" AT TIME ZONE \'America/Guayaquil\') <= ?', [$value]));
    }

    private function entry(ProgressReport $report, string $projectId): array
    {
        $version = $report->versions->sortByDesc('versionNumber')->first();
        return ['id' => $report->id, 'budgetItem' => ['id' => $report->budgetItem->id, 'code' => $report->budgetItem->code, 'description' => $report->budgetItem->description, 'unit' => $report->budgetItem->unit],
            'recordedBy' => ['id' => $report->author->id, 'fullName' => $report->author->fullName], 'quantity' => (float) $version->quantity,
            'recordedAt' => $version->recordedAt->toISOString(), 'notes' => $version->notes, 'latitude' => $version->latitude === null ? null : (float) $version->latitude,
            'longitude' => $version->longitude === null ? null : (float) $version->longitude, 'photos' => $version->photos->map(fn ($photo) => ['id' => $photo->id, 'url' => "/projects/{$projectId}/progress/{$report->id}/photos/{$photo->id}"])->all(),
            'status' => $version->status, 'version' => $version->versionNumber, 'observation' => $version->observation];
    }

    private function quantityByItem($reports, array $statuses): array
    {
        $totals = [];
        foreach ($reports as $report) {
            $version = $report->versions->sortByDesc('versionNumber')->first();
            if ($version && in_array($version->status, $statuses, true)) {
                $totals[$report->budgetItemId] = round(($totals[$report->budgetItemId] ?? 0) + (float) $version->quantity, 4);
            }
        }
        return $totals;
    }

    private function summaryCategory(BudgetCategory $category, array $approved, array $claimed): array
    {
        $items = $category->items->map(function (BudgetItem $item) use ($approved, $claimed): array {
            $executed = $approved[$item->id] ?? 0;
            return ['budgetItemId' => $item->id, 'code' => $item->code, 'description' => $item->description, 'unit' => $item->unit,
                'plannedQuantity' => (float) $item->quantity, 'executedQuantity' => $executed,
                'remainingQuantity' => round(max(0, (float) $item->quantity - ($claimed[$item->id] ?? 0)), 4), 'progressPercent' => $this->percent($executed, (float) $item->quantity)];
        });
        return ['id' => $category->id, 'name' => $category->name, 'progressPercent' => $items->count() ? round($items->avg('progressPercent'), 2) : 0, 'items' => $items->all()];
    }

    private function percent(float $value, float $total): float
    {
        return $total <= 0 ? 0 : min(100, round($value / $total * 100, 2));
    }

    private function invalid(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => [$message]]);
    }
}
