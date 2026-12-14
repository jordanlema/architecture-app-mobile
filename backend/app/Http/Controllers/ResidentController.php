<?php

namespace App\Http\Controllers;

use App\Services\ProgressService;
use App\Services\ResidentService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResidentController extends Controller
{
    public function __construct(private readonly ResidentService $residents, private readonly ProgressService $progress)
    {
    }

    public function store(Request $request): JsonResponse
    {
        $input = $request->validate([
            'fullName' => ['required', 'string', 'min:1', 'max:160'],
            'email' => ['required', 'string', 'email', 'max:254'],
            'password' => ['required', 'string', 'min:12'],
        ], [
            'fullName.required' => 'Ingresa el nombre completo.',
            'fullName.max' => 'El nombre supera la longitud permitida.',
            'email.email' => 'Ingresa un correo válido.',
            'email.max' => 'El correo supera la longitud permitida.',
            'password.min' => Messages::RESIDENT_PASSWORD_POLICY,
        ]);

        return ApiResponse::success($this->residents->create($request->user(), $input), Messages::RESIDENT_CREATED, 201);
    }

    public function index(Request $request): JsonResponse
    {
        return ApiResponse::success($this->residents->list($request->user()));
    }

    public function available(Request $request): JsonResponse
    {
        return ApiResponse::success($this->residents->available($request->user()));
    }

    public function show(Request $request, string $residentId): JsonResponse
    {
        return ApiResponse::success($this->residents->show($request->user(), $residentId));
    }

    public function activity(Request $request, string $residentId): JsonResponse
    {
        $input = $request->validate(['page' => ['sometimes', 'integer', 'min:1'], 'limit' => ['sometimes', 'integer', 'min:1', 'max:100']]);

        return ApiResponse::success($this->progress->residentActivity($request->user(), $residentId, (int) ($input['page'] ?? 1), (int) ($input['limit'] ?? 20)));
    }
}
