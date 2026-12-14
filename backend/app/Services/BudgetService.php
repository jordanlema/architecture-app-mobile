<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\BudgetCategory;
use App\Models\BudgetItem;
use App\Models\Project;
use App\Models\User;
use App\Support\Messages;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class BudgetService
{
    public function __construct(private readonly ProjectService $projects, private readonly BudgetImportService $importer)
    {
    }

    public function preview(User $user, string $projectId, ?string $path, ?string $originalName, int $size): array
    {
        $this->projects->findOwnedProject($user, $projectId);
        if (! $path || ! $originalName || ! str_ends_with(strtolower($originalName), '.xlsx')) {
            throw new HttpException(400, Messages::BUDGET_FILE_INVALID);
        }
        if ($size > 10 * 1024 * 1024) {
            throw new HttpException(413, Messages::BUDGET_FILE_TOO_LARGE);
        }

        try {
            return $this->importer->preview($path);
        } catch (\Throwable $error) {
            $allowed = [Messages::BUDGET_HEADER_INVALID, Messages::BUDGET_NO_ITEMS, Messages::BUDGET_UNIT_INVALID, Messages::BUDGET_FILE_INVALID];
            throw new HttpException(400, in_array($error->getMessage(), $allowed, true) ? $error->getMessage() : Messages::BUDGET_FILE_INVALID);
        }
    }

    public function create(User $user, string $projectId, array $input): void
    {
        $project = $this->projects->findOwnedProject($user, $projectId);
        $this->validateUnits($input['categories']);

        DB::transaction(function () use ($project, $input): void {
            Project::query()->whereKey($project->id)->lockForUpdate()->firstOrFail();
            if (Budget::query()->where('projectId', $project->id)->exists()) {
                throw new ConflictHttpException(Messages::BUDGET_EXISTS);
            }
            $this->saveBudget($project, $input['categories']);
        });
    }

    public function delete(User $user, string $projectId): void
    {
        $project = $this->projects->findOwnedProject($user, $projectId);
        DB::transaction(fn () => Budget::query()->where('projectId', $project->id)->delete());
    }

    public function item(User $user, string $projectId, string $itemId): array
    {
        $project = $this->projects->findForUser($user, $projectId);
        $item = BudgetItem::query()
            ->with('category.budget')
            ->whereKey($itemId)
            ->whereHas('category.budget', fn ($query) => $query->where('projectId', $project->id))
            ->first();
        if (! $item) {
            throw new NotFoundHttpException('No se encontró el rubro.');
        }

        return ['id' => $item->id, 'code' => $item->code, 'description' => $item->description, 'unit' => $item->unit];
    }

    public function totals(Project $project): array
    {
        $budget = Budget::query()->with('categories.items')->where('projectId', $project->id)->first();
        $categories = $budget?->categories ?? collect();
        $total = 0.0;
        foreach ($categories as $category) {
            foreach ($category->items as $item) {
                $total += round((float) $item->quantity * (float) $item->unitPrice, 2);
            }
        }

        return ['hasBudget' => $budget !== null, 'total' => round($total, 2)];
    }

    private function saveBudget(Project $project, array $categories): void
    {
        $budget = Budget::query()->create(['id' => (string) Str::uuid(), 'projectId' => $project->id]);
        foreach ($categories as $categoryOrder => $categoryInput) {
            $category = BudgetCategory::query()->create([
                'id' => (string) Str::uuid(),
                'name' => trim($categoryInput['name']),
                'displayOrder' => $categoryOrder,
                'budgetId' => $budget->id,
            ]);
            $this->saveItems($category, $categoryInput['items']);
        }
    }

    private function saveItems(BudgetCategory $category, array $items): void
    {
        foreach ($items as $order => $input) {
            BudgetItem::query()->create([
                'id' => (string) Str::uuid(),
                'code' => trim($input['code'] ?? '') ?: null,
                'description' => trim($input['description']),
                'unit' => $this->normalizeUnit($input['unit']),
                'quantity' => round((float) $input['quantity'], 4),
                'unitPrice' => round((float) $input['unitPrice'], 4),
                'displayOrder' => $order,
                'categoryId' => $category->id,
            ]);
        }
    }

    private function validateUnits(array $categories): void
    {
        $valid = ['u', 'un', 'und', 'unidad', 'm', 'm2', 'm3', 'kg', 'g', 'lb', 'qq', 'ton', 'l', 'lt', 'gal', 'saco', 'h', 'hr', 'jornal', 'dia', 'mes', 'punto', 'viaje', 'global'];
        foreach ($categories as $category) {
            foreach ($category['items'] as $item) {
                if (! in_array($this->normalizeUnit($item['unit']), $valid, true)) {
                    abort(400, Messages::BUDGET_UNIT_INVALID);
                }
            }
        }
    }

    private function normalizeUnit(string $value): string
    {
        $normalized = mb_strtolower(trim($value));
        return ['m²' => 'm2', 'm³' => 'm3', 'unidad' => 'und', 'unidades' => 'und'][$normalized] ?? $normalized;
    }
}
