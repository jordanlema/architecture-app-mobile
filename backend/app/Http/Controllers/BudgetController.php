<?php

namespace App\Http\Controllers;

use App\Services\BudgetService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    public function __construct(private readonly BudgetService $budgets)
    {
    }

    public function preview(Request $request, string $projectId): JsonResponse
    {
        $request->validate(['file' => ['required', 'file', 'max:10240']]);
        $file = $request->file('file');

        return ApiResponse::success($this->budgets->preview($request->user(), $projectId, $file?->getRealPath(), $file?->getClientOriginalName(), (int) $file?->getSize()), 'Presupuesto analizado correctamente.', 201);
    }

    public function store(Request $request, string $projectId): JsonResponse
    {
        $input = $request->validate([
            'categories' => ['required', 'array', 'min:1', 'max:100'],
            'categories.*.name' => ['required', 'string', 'min:1', 'max:120'],
            'categories.*.items' => ['required', 'array', 'min:1', 'max:500'],
            'categories.*.items.*.code' => ['nullable', 'string', 'max:80'],
            'categories.*.items.*.description' => ['required', 'string', 'min:1', 'max:240'],
            'categories.*.items.*.unit' => ['required', 'string', 'min:1', 'max:20'],
            'categories.*.items.*.quantity' => ['required', 'numeric', 'min:0.0001', 'decimal:0,4'],
            'categories.*.items.*.unitPrice' => ['required', 'numeric', 'min:0', 'decimal:0,4'],
        ], [
            'categories.required' => 'Agrega al menos una categoría.',
            'categories.min' => 'Agrega al menos una categoría.',
            'categories.max' => 'El presupuesto supera el máximo de categorías permitido.',
            'categories.*.name.required' => 'Ingresa el nombre de la categoría.',
            'categories.*.items.required' => 'Agrega al menos un rubro a cada categoría.',
            'categories.*.items.min' => 'Agrega al menos un rubro a cada categoría.',
            'categories.*.items.max' => 'La categoría supera el máximo de rubros permitido.',
            'categories.*.items.*.unit.required' => 'Selecciona la unidad del rubro.',
            'categories.*.items.*.quantity.min' => 'La cantidad debe ser mayor a cero.',
            'categories.*.items.*.unitPrice.min' => 'El precio unitario no puede ser negativo.',
        ]);
        $this->budgets->create($request->user(), $projectId, $input);

        return ApiResponse::success(null, Messages::BUDGET_SAVED, 201);
    }

    public function destroy(Request $request, string $projectId): JsonResponse
    {
        $this->budgets->delete($request->user(), $projectId);

        return ApiResponse::success(null, Messages::BUDGET_DELETED);
    }

    public function item(Request $request, string $projectId, string $budgetItemId): JsonResponse
    {
        return ApiResponse::success($this->budgets->item($request->user(), $projectId, $budgetItemId));
    }
}
