<?php

namespace App\Http\Controllers;

use App\Services\IncidentService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IncidentController extends Controller
{
    public function __construct(private readonly IncidentService $incidents)
    {
    }

    public function store(Request $request, string $projectId): JsonResponse
    {
        $input = $request->validate([
            'title' => ['required', 'string', 'min:2', 'max:160'],
            'reason' => ['required', 'string', 'min:2', 'max:2000'],
            'discoveredAt' => ['required', 'date'],
            'proposedCategory' => ['required', 'string', 'min:1', 'max:120'],
            'proposedDescription' => ['required', 'string', 'min:1', 'max:240'],
            'unit' => ['required', 'string', 'min:1', 'max:20'],
            'quantity' => ['required', 'numeric', 'min:0.0001', 'decimal:0,4'],
        ], [
            'title.required' => Messages::INCIDENT_REASON_REQUIRED,
            'reason.required' => Messages::INCIDENT_REASON_REQUIRED,
            'proposedCategory.required' => 'Ingresa una categoría para el rubro.',
            'proposedDescription.required' => 'Ingresa la descripción del rubro.',
            'quantity.min' => 'La cantidad debe ser mayor a cero.',
        ]);

        return ApiResponse::success($this->incidents->create($request->user(), $projectId, $input), Messages::INCIDENT_CREATED, 201);
    }

    public function index(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->incidents->list($request->user(), $projectId));
    }

    public function review(Request $request, string $projectId, string $incidentId): JsonResponse
    {
        $input = $request->validate([
            'decision' => ['required', 'in:approve,reject'],
            'observation' => ['nullable', 'string', 'max:2000'],
            'unitPrice' => ['sometimes', 'numeric', 'min:0', 'decimal:0,4'],
            'additionalDays' => ['sometimes', 'integer', 'min:0', 'max:3650'],
        ], [
            'decision.in' => 'Selecciona una decisión válida.',
            'observation.required' => Messages::INCIDENT_REVIEW_REQUIRED,
            'unitPrice.numeric' => 'Ingresa un precio unitario válido.',
            'unitPrice.min' => 'El precio unitario no puede ser negativo.',
            'additionalDays.integer' => 'Los días adicionales deben ser un número entero.',
            'additionalDays.max' => 'El plazo adicional no puede superar 10 años.',
        ]);

        return ApiResponse::success($this->incidents->review($request->user(), $projectId, $incidentId, $input), Messages::INCIDENT_REVIEWED, 201);
    }
}
