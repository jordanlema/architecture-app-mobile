<?php

namespace App\Http\Controllers;

use App\Services\ProjectService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function __construct(private readonly ProjectService $projects)
    {
    }

    public function index(Request $request): JsonResponse
    {
        return ApiResponse::success($this->projects->owned($request->user()));
    }

    public function assigned(Request $request): JsonResponse
    {
        return ApiResponse::success($this->projects->assigned($request->user()));
    }

    public function overview(Request $request): JsonResponse
    {
        return ApiResponse::success($this->projects->overview($request->user()));
    }

    public function store(Request $request): JsonResponse
    {
        $input = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'location' => ['required', 'string', 'min:2', 'max:200'],
            'latitude' => ['nullable', 'required_with:longitude', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'required_with:latitude', 'numeric', 'between:-180,180'],
            'client' => ['required', 'string', 'min:2', 'max:160'],
            'startDate' => ['required', 'date_format:Y-m-d'],
            'durationDays' => ['required', 'integer', 'min:1', 'max:3650'],
            'totalBudget' => ['required', 'numeric', 'min:0', 'decimal:0,2'],
        ], [
            'name.required' => 'Ingresa el nombre de la obra.',
            'name.min' => 'El nombre debe tener al menos 2 caracteres.',
            'name.max' => 'El nombre supera la longitud permitida.',
            'location.required' => 'Ingresa la ubicación de la obra.',
            'location.min' => 'La ubicación debe tener al menos 2 caracteres.',
            'location.max' => 'La ubicación supera la longitud permitida.',
            'latitude.between' => 'La latitud de la ubicación no es válida.',
            'longitude.between' => 'La longitud de la ubicación no es válida.',
            'latitude.required_with' => 'Registra la latitud y longitud juntas.',
            'longitude.required_with' => 'Registra la latitud y longitud juntas.',
            'client.required' => 'Ingresa el nombre del contratante.',
            'client.min' => 'El contratante debe tener al menos 2 caracteres.',
            'client.max' => 'El contratante supera la longitud permitida.',
            'startDate.date_format' => 'Selecciona una fecha válida.',
            'durationDays.integer' => 'El plazo debe ser un número entero.',
            'durationDays.min' => 'El plazo debe ser de al menos un día.',
            'durationDays.max' => 'El plazo supera el máximo permitido.',
            'totalBudget.numeric' => 'Ingresa un presupuesto válido.',
            'totalBudget.min' => 'El presupuesto no puede ser negativo.',
        ]);

        return ApiResponse::success($this->projects->create($request->user(), $input), Messages::PROJECT_CREATED, 201);
    }

    public function show(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->projects->detail($request->user(), $projectId));
    }
}
