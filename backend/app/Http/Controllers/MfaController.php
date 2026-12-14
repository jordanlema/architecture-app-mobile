<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\MfaService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MfaController extends Controller
{
    public function __construct(private readonly MfaService $mfa)
    {
    }

    public function status(Request $request): JsonResponse
    {
        return ApiResponse::success($this->mfa->status($request->user()));
    }

    public function setup(Request $request): JsonResponse
    {
        return ApiResponse::success($this->mfa->beginSetup($request->user()), Messages::MFA_SETUP_STARTED, 201);
    }

    public function enable(Request $request): JsonResponse
    {
        $input = $request->validate(['code' => ['required', 'string', 'regex:/^\d{6}$/']]);
        $this->mfa->enable($request->user(), $input['code']);

        return ApiResponse::success(null, Messages::MFA_ENABLED, 201);
    }

    public function disable(Request $request): JsonResponse
    {
        $input = $request->validate([
            'password' => ['required', 'string'],
            'code' => ['required', 'string', 'regex:/^\d{6}$/'],
        ]);
        $this->mfa->disable($request->user(), $input['password'], $input['code']);

        return ApiResponse::success(null, Messages::MFA_DISABLED, 201);
    }
}
