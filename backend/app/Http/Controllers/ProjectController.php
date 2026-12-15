<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProjectRequest;
use App\Services\ProjectService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function __construct(private readonly ProjectService $projects) {}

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

    public function store(ProjectRequest $request): JsonResponse
    {
        return ApiResponse::success($this->projects->create($request->user(), $request->validated()), Messages::PROJECT_CREATED, 201);
    }

    public function update(ProjectRequest $request, string $projectId): JsonResponse
    {
        $this->projects->update($request->user(), $projectId, $request->validated());

        return ApiResponse::success(null, Messages::PROJECT_UPDATED);
    }

    public function archive(Request $request, string $projectId): JsonResponse
    {
        $this->projects->archive($request->user(), $projectId);

        return ApiResponse::success(null, Messages::PROJECT_ARCHIVED);
    }

    public function restore(Request $request, string $projectId): JsonResponse
    {
        $this->projects->restore($request->user(), $projectId);

        return ApiResponse::success(null, Messages::PROJECT_RESTORED);
    }

    public function show(Request $request, string $projectId): JsonResponse
    {
        return ApiResponse::success($this->projects->detail($request->user(), $projectId));
    }
}
