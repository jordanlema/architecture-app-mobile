<?php

namespace App\Http\Controllers;

use App\Services\ExpenseService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    public function __construct(private readonly ExpenseService $expenses)
    {
    }

    public function store(Request $request, string $projectId): JsonResponse
    {
        $input = $request->validate([
            'categoryId' => ['required', 'uuid'],
            'description' => ['required', 'string', 'min:2', 'max:240'],
            'vendor' => ['nullable', 'string', 'max:180'],
            'amount' => ['required', 'numeric', 'min:0.01', 'decimal:0,2'],
            'spentAt' => ['required', 'date_format:Y-m-d'],
        ], [
            'categoryId.required' => 'Selecciona una categoría para el gasto.',
            'description.required' => 'Ingresa una descripción del gasto.',
            'description.min' => 'Ingresa una descripción del gasto.',
            'description.max' => 'Ingresa una descripción del gasto.',
            'amount.required' => Messages::EXPENSE_AMOUNT_INVALID,
            'amount.numeric' => Messages::EXPENSE_AMOUNT_INVALID,
            'amount.min' => Messages::EXPENSE_AMOUNT_INVALID,
            'spentAt.date_format' => 'Usa una fecha válida para el gasto.',
        ]);

        return ApiResponse::success($this->expenses->create($request->user(), $projectId, $input), Messages::EXPENSE_CREATED, 201);
    }

    public function index(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->expenses->list($request->user(), $projectId));
    }

    public function summary(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->expenses->summary($request->user(), $projectId));
    }

    public function review(Request $request, string $projectId, string $expenseId): JsonResponse
    {
        $input = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
            'observation' => ['nullable', 'string', 'max:2000'],
        ], [
            'decision.in' => Messages::EXPENSE_STATUS_INVALID,
        ]);

        return ApiResponse::success($this->expenses->review($request->user(), $projectId, $expenseId, $input), Messages::EXPENSE_REVIEWED, 201);
    }
}
