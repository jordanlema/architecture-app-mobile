<?php

namespace App\Http\Controllers;

use App\Services\ProgressService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    public function __construct(private readonly ProgressService $progress)
    {
    }

    public function store(Request $request, string $projectId): JsonResponse
    {
        $input = $request->validate([
            'id' => ['required', 'uuid'], 'budgetItemId' => ['required', 'uuid'],
            'quantity' => ['required', 'numeric', 'gt:0', 'decimal:0,2'], 'recordedAt' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'], 'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'], 'photos' => ['sometimes', 'array', 'max:6'],
            'photos.*' => ['file', 'max:5120', 'mimetypes:image/jpeg,image/png,image/webp'],
        ], [
            'id.uuid' => 'La clave única no coincide con el identificador de la planilla.',
            'budgetItemId.uuid' => 'No se encontró el rubro de presupuesto.',
            'quantity.numeric' => 'Ingresa una cantidad válida mayor a cero.', 'quantity.gt' => 'Ingresa una cantidad válida mayor a cero.',
            'recordedAt.date' => 'Usa una fecha y hora válidas.', 'notes.max' => 'La observación supera la longitud permitida.',
            'photos.max' => 'Una planilla puede tener hasta seis fotografías.', 'photos.*.mimetypes' => 'Solo se permiten fotografías JPG, PNG o WEBP.',
        ]);
        $this->progress->create($this->project($request, $projectId), $request->user(), $request->header('Idempotency-Key'), $input, $request->file('photos', []));
        return ApiResponse::success(null, 'Planilla enviada a revisión.', 201);
    }

    public function index(Request $request, string $projectId): JsonResponse
    {
        $filters = $request->validate([
            'budgetItemId' => ['sometimes', 'uuid'], 'categoryId' => ['sometimes', 'uuid'], 'recordedById' => ['sometimes', 'uuid'],
            'from' => ['sometimes', 'date_format:Y-m-d'], 'to' => ['sometimes', 'date_format:Y-m-d'],
            'page' => ['sometimes', 'integer', 'min:1'], 'limit' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);
        return ApiResponse::success($this->progress->list($this->project($request, $projectId), $request->user(), $filters));
    }

    public function show(Request $request, string $projectId, string $progressId): JsonResponse
    {
        return ApiResponse::success($this->progress->show($this->project($request, $projectId), $progressId));
    }

    public function history(Request $request, string $projectId, string $progressId): JsonResponse
    {
        return ApiResponse::success($this->progress->history($this->project($request, $projectId), $progressId));
    }

    public function photo(Request $request, string $projectId, string $progressId, string $photoId): \Symfony\Component\HttpFoundation\Response
    {
        $photo = $this->progress->photo($this->project($request, $projectId), $progressId, $photoId);
        return response($photo->data)->header('Content-Type', $photo->mimeType)->header('Cache-Control', 'private, max-age=300');
    }

    public function summary(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->progress->summary($this->project($request, $projectId)));
    }

    public function budgetItems(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->progress->budgetItems($this->project($request, $projectId)));
    }

    public function filterOptions(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->progress->filterOptions($this->project($request, $projectId), $request->user()));
    }

    public function financialSummary(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->progress->financialSummary($this->project($request, $projectId)));
    }

    public function update(Request $request, string $projectId, string $progressId): JsonResponse
    {
        $input = $request->validate([
            'quantity' => ['sometimes', 'numeric', 'gt:0', 'decimal:0,2'], 'recordedAt' => ['sometimes', 'date'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:2000'], 'removedPhotoIds' => ['sometimes', 'array'],
            'removedPhotoIds.*' => ['uuid'], 'photos' => ['sometimes', 'array', 'max:6'],
            'photos.*' => ['file', 'max:5120', 'mimetypes:image/jpeg,image/png,image/webp'],
        ]);
        $this->progress->update($this->project($request, $projectId), $progressId, $request->user(), $input, $request->file('photos', []));
        return ApiResponse::success(null, 'Corrección guardada y enviada a revisión.');
    }

    public function rectify(Request $request, string $projectId, string $progressId): JsonResponse
    {
        $input = $request->validate([
            'reason' => ['required', 'string', 'min:2', 'max:2000'], 'quantity' => ['sometimes', 'numeric', 'gt:0', 'decimal:0,2'],
            'recordedAt' => ['sometimes', 'date'], 'notes' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'removedPhotoIds' => ['sometimes', 'array'], 'removedPhotoIds.*' => ['uuid'],
            'photos' => ['sometimes', 'array', 'max:6'], 'photos.*' => ['file', 'max:5120', 'mimetypes:image/jpeg,image/png,image/webp'],
        ], ['reason.required' => 'Escribe el motivo de la rectificación.', 'reason.min' => 'Escribe el motivo de la rectificación.']);
        $this->progress->rectify($this->project($request, $projectId), $progressId, $request->user(), $input, $request->file('photos', []));
        return ApiResponse::success(null, 'Rectificación enviada a revisión.', 201);
    }

    public function review(Request $request, string $projectId, string $progressId): JsonResponse
    {
        $input = $request->validate(['decision' => ['required', 'in:approved,returned'], 'observation' => ['nullable', 'string', 'max:2000']], [
            'decision.in' => 'Selecciona una decisión válida.', 'observation.max' => 'La observación supera la longitud permitida.',
        ]);
        $this->progress->review($this->project($request, $projectId), $progressId, $request->user(), $input);
        return ApiResponse::success(null, 'Revisión de planilla registrada.', 201);
    }

    public function deactivate(Request $request, string $projectId, string $progressId): JsonResponse
    {
        $this->progress->deactivate($this->project($request, $projectId), $progressId, $request->user());
        return ApiResponse::success(null, 'Planilla anulada correctamente.');
    }

    private function project(Request $request, string $projectId): \App\Models\Project
    {
        $user = $request->user();
        $project = \App\Models\Project::whereKey($projectId)
            ->where('status', '!=', 'archived')
            ->where(fn ($query) => $query->when($user->isArchitect(), fn ($q) => $q->where('ownerId', $user->id))
                ->when($user->isResident(), fn ($q) => $q->orWhere('residentId', $user->id)))
            ->first();
        if (! $project) {
            throw new \Symfony\Component\HttpKernel\Exception\NotFoundHttpException('No se encontró la obra.');
        }
        return $project;
    }
}
