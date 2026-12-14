<?php

namespace App\Http\Controllers;

use App\Services\AuthService;
use App\Support\ApiResponse;
use App\Support\Messages;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    public function login(Request $request): JsonResponse
    {
        $input = $request->validate([
            'email' => ['required', 'string', 'email', 'max:254'],
            'password' => ['required', 'string'],
            'mfaCode' => ['nullable', 'string', 'regex:/^\d{6}$/'],
        ]);

        return ApiResponse::success(
            $this->auth->login($input['email'], $input['password'], $input['mfaCode'] ?? null),
            Messages::LOGIN_SUCCESS,
        );
    }

    public function verifyMfa(Request $request): JsonResponse
    {
        $input = $request->validate([
            'challengeToken' => ['required', 'string', 'max:128'],
            'code' => ['required', 'string', 'regex:/^\d{6}$/'],
        ]);

        return ApiResponse::success(
            $this->auth->verifyMfa($input['challengeToken'], $input['code']),
            Messages::LOGIN_SUCCESS,
        );
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return ApiResponse::success(null, 'Sesión cerrada correctamente.');
    }
}
