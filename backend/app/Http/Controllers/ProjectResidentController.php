<?php

namespace App\Http\Controllers;

use App\Services\ResidentService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectResidentController extends Controller
{
    public function __construct(private readonly ResidentService $residents)
    {
    }

    public function assign(Request $request, string $projectId): JsonResponse
    {
        $input = $request->validate(['residentId' => ['required', 'uuid']]);
        $this->residents->assign($request->user(), $projectId, $input['residentId']);

        return ApiResponse::success(null, Messages::RESIDENT_ASSIGNED);
    }

    public function remove(Request $request, string $projectId): JsonResponse
    {
        $this->residents->remove($request->user(), $projectId);

        return ApiResponse::success(null, Messages::RESIDENT_REMOVED);
    }
}
