<?php

namespace App\Services;

use App\Models\BudgetCategory;
use App\Models\Expense;
use App\Models\ExpenseReview;
use App\Models\Project;
use App\Models\User;
use App\Support\Messages;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ExpenseService
{
    public function __construct(private readonly ProjectService $projects)
    {
    }

    public function create(User $user, string $projectId, array $input): array
    {
        $project = $this->projects->findForUser($user, $projectId);
        $this->validateDate($project, $input['spentAt']);
        $category = BudgetCategory::query()->whereKey($input['categoryId'])
            ->whereHas('budget', fn ($query) => $query->where('projectId', $project->id))->first();
        if (! $category) {
            throw new NotFoundHttpException('Selecciona una categoría para el gasto.');
        }
        $isArchitect = $user->isArchitect();
        $expense = Expense::query()->create([
            'id' => (string) Str::uuid(),
            'projectId' => $project->id,
            'budgetCategoryId' => $category->id,
            'createdById' => $user->id,
            'reviewedById' => $isArchitect ? $user->id : null,
            'description' => trim($input['description']),
            'vendor' => trim($input['vendor'] ?? '') ?: null,
            'amount' => round((float) $input['amount'], 2),
            'spentAt' => $input['spentAt'],
            'status' => $isArchitect ? 'approved' : 'pending',
            'reviewObservation' => null,
            'createdAt' => now(),
            'reviewedAt' => $isArchitect ? now() : null,
        ]);

        return $this->serialize($expense->load(['category', 'author', 'reviewer']));
    }

    public function list(User $user, string $projectId): array
    {
        $project = $this->projects->findForUser($user, $projectId);
        $query = Expense::query()->with(['category', 'author', 'reviewer'])->where('projectId', $project->id);
        if (! $user->isArchitect()) {
            $query->where('createdById', $user->id);
        }

        return $query->orderByDesc('spentAt')->orderByDesc('createdAt')->limit(500)->get()
            ->map(fn (Expense $expense) => $this->serialize($expense))->all();
    }

    public function summary(User $user, string $projectId): array
    {
        $project = $this->projects->findOwnedProject($user, $projectId);
        $expenses = Expense::query()->with('category')
            ->where('projectId', $project->id)->where('status', 'approved')
            ->orderByDesc('spentAt')->orderByDesc('createdAt')->get();
        $groups = [];
        foreach ($expenses as $expense) {
            $key = $expense->budgetCategoryId;
            $groups[$key] ??= ['category' => $expense->category->name, 'amount' => 0.0];
            $groups[$key]['amount'] = round($groups[$key]['amount'] + (float) $expense->amount, 2);
        }
        $recent = $expenses->take(10)->map(fn (Expense $expense) => $this->serialize($expense->load(['author', 'reviewer'])))->all();

        return [
            'approvedTotal' => round($expenses->sum(fn (Expense $expense) => (float) $expense->amount), 2),
            'pendingCount' => Expense::query()->where('projectId', $project->id)->where('status', 'pending')->count(),
            'categories' => array_values($groups),
            'recent' => $recent,
        ];
    }

    public function review(User $user, string $projectId, string $expenseId, array $input): array
    {
        $project = $this->projects->findOwnedProject($user, $projectId);
        if ($input['decision'] === 'rejected' && trim($input['observation'] ?? '') === '') {
            abort(400, Messages::EXPENSE_REVIEW_REASON_REQUIRED);
        }

        $expense = DB::transaction(function () use ($user, $project, $expenseId, $input): Expense {
            $current = Expense::query()->where('projectId', $project->id)->whereKey($expenseId)->lockForUpdate()->first();
            if (! $current) {
                throw new NotFoundHttpException(Messages::EXPENSE_UNAVAILABLE);
            }
            if ($current->status !== 'pending') {
                throw new ConflictHttpException(Messages::EXPENSE_STATUS_INVALID);
            }
            $current->status = $input['decision'];
            $current->reviewObservation = trim($input['observation'] ?? '') ?: null;
            $current->reviewedById = $user->id;
            $current->reviewedAt = now();
            $current->save();
            ExpenseReview::query()->create([
                'id' => (string) Str::uuid(),
                'expenseId' => $current->id,
                'reviewerId' => $user->id,
                'decision' => $current->status,
                'observation' => $current->reviewObservation,
                'createdAt' => now(),
            ]);

            return $current;
        });

        return $this->serialize($expense->load(['category', 'author', 'reviewer']));
    }

    private function validateDate(Project $project, string $date): void
    {
        if ($date < $project->startDate->format('Y-m-d') || $date > now()->toDateString()) {
            abort(400, 'Usa una fecha válida para el gasto.');
        }
    }

    private function serialize(Expense $expense): array
    {
        return [
            'id' => $expense->id,
            'category' => ['id' => $expense->category->id, 'name' => $expense->category->name],
            'description' => $expense->description,
            'vendor' => $expense->vendor,
            'amount' => (float) $expense->amount,
            'spentAt' => $expense->spentAt->format('Y-m-d'),
            'status' => $expense->status,
            'reviewObservation' => $expense->reviewObservation,
            'createdBy' => $expense->author ? ['id' => $expense->author->id, 'fullName' => $expense->author->fullName] : null,
            'reviewedBy' => $expense->reviewer ? ['id' => $expense->reviewer->id, 'fullName' => $expense->reviewer->fullName] : null,
            'createdAt' => $expense->createdAt->toISOString(),
            'reviewedAt' => $expense->reviewedAt?->toISOString(),
        ];
    }
}
