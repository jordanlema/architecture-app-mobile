<?php

namespace App\Support;

use Illuminate\Http\JsonResponse;

final class ApiResponse
{
    public static function success(
        mixed $data,
        string $message = 'Operación realizada correctamente.',
        int $status = 200,
    ): JsonResponse {
        $payload = ['data' => $data, 'message' => $message, 'status' => $status];

        if (is_array($data) && isset($data['data'], $data['metadata']) && is_array($data['data'])) {
            $payload['data'] = $data['data'];
            $payload['metadata'] = $data['metadata'];
        }

        return response()->json($payload, $status);
    }

    public static function failure(string $message, int $status): JsonResponse
    {
        return response()->json([
            'data' => null,
            'message' => $message,
            'status' => $status,
        ], $status);
    }
}
