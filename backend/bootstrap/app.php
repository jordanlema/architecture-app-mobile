<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use App\Http\Middleware\EnsureRole;
use App\Console\Commands\CreateInitialArchitect;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use App\Support\Messages;
use App\Support\ApiResponse;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withCommands([CreateInitialArchitect::class])
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias(['role' => EnsureRole::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
        $exceptions->render(function (ValidationException $exception, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            $message = collect($exception->errors())->flatten()->unique()->implode('. ');

            return ApiResponse::failure($message ?: Messages::UNEXPECTED, 422);
        });
        $exceptions->render(function (\Throwable $exception, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            $status = $exception instanceof HttpExceptionInterface ? $exception->getStatusCode() : 500;
            $message = match ($status) {
                401 => $exception->getMessage() ?: Messages::UNAUTHORIZED,
                404 => $exception->getMessage() ?: Messages::PROJECT_UNAVAILABLE,
                413 => Messages::BUDGET_FILE_TOO_LARGE,
                default => $status >= 500 ? Messages::UNEXPECTED : ($exception->getMessage() ?: Messages::UNEXPECTED),
            };

            return ApiResponse::failure($message, $status);
        });
    })->create();
