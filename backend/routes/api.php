<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\IncidentController;
use App\Http\Controllers\MfaController;
use App\Http\Controllers\ProgressController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectResidentController;
use App\Http\Controllers\ResidentController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['data' => ['status' => 'ok'], 'message' => 'Operación realizada correctamente.', 'status' => 200]));
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
Route::post('/auth/mfa/verify', [AuthController::class, 'verifyMfa'])->middleware('throttle:6,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/mfa/status', [MfaController::class, 'status']);
    Route::post('/auth/mfa/setup', [MfaController::class, 'setup']);
    Route::post('/auth/mfa/enable', [MfaController::class, 'enable']);
    Route::post('/auth/mfa/disable', [MfaController::class, 'disable']);

    Route::get('/projects/assigned', [ProjectController::class, 'assigned'])->middleware('role:resident');
    Route::get('/projects/overview', [ProjectController::class, 'overview'])->middleware('role:architect');
    Route::get('/projects', [ProjectController::class, 'index'])->middleware('role:architect');
    Route::post('/projects', [ProjectController::class, 'store'])->middleware('role:architect');
    Route::put('/projects/{projectId}', [ProjectController::class, 'update'])->middleware('role:architect');
    Route::delete('/projects/{projectId}', [ProjectController::class, 'archive'])->middleware('role:architect');
    Route::patch('/projects/{projectId}/restore', [ProjectController::class, 'restore'])->middleware('role:architect');
    Route::get('/projects/{projectId}', [ProjectController::class, 'show'])->middleware('role:architect');

    Route::post('/residents', [ResidentController::class, 'store'])->middleware('role:architect');
    Route::get('/residents/available', [ResidentController::class, 'available'])->middleware('role:architect');
    Route::get('/residents', [ResidentController::class, 'index'])->middleware('role:architect');
    Route::get('/residents/{residentId}/activity', [ResidentController::class, 'activity'])->middleware('role:architect');
    Route::get('/residents/{residentId}', [ResidentController::class, 'show'])->middleware('role:architect');

    Route::put('/projects/{projectId}/resident', [ProjectResidentController::class, 'assign'])->middleware('role:architect');
    Route::delete('/projects/{projectId}/resident', [ProjectResidentController::class, 'remove'])->middleware('role:architect');

    Route::post('/projects/{projectId}/budget/preview', [BudgetController::class, 'preview'])->middleware('role:architect');
    Route::post('/projects/{projectId}/budget', [BudgetController::class, 'store'])->middleware('role:architect');
    Route::delete('/projects/{projectId}/budget', [BudgetController::class, 'destroy'])->middleware('role:architect');
    Route::get('/projects/{projectId}/budget/items/{budgetItemId}', [BudgetController::class, 'item']);

    Route::get('/projects/{projectId}/progress/summary', [ProgressController::class, 'summary']);
    Route::get('/projects/{projectId}/progress/budget-items', [ProgressController::class, 'budgetItems'])->middleware('role:architect');
    Route::get('/projects/{projectId}/progress/filter-options', [ProgressController::class, 'filterOptions']);
    Route::get('/projects/{projectId}/progress/financial-summary', [ProgressController::class, 'financialSummary'])->middleware('role:architect');
    Route::post('/projects/{projectId}/progress', [ProgressController::class, 'store'])->middleware('role:architect');
    Route::get('/projects/{projectId}/progress', [ProgressController::class, 'index']);
    Route::get('/projects/{projectId}/progress/{progressId}/history', [ProgressController::class, 'history']);
    Route::get('/projects/{projectId}/progress/{progressId}/photos/{photoId}', [ProgressController::class, 'photo']);
    Route::get('/projects/{projectId}/progress/{progressId}', [ProgressController::class, 'show']);
    Route::patch('/projects/{projectId}/progress/{progressId}', [ProgressController::class, 'update'])->middleware('role:architect');
    Route::post('/projects/{projectId}/progress/{progressId}/rectifications', [ProgressController::class, 'rectify'])->middleware('role:architect');
    Route::post('/projects/{projectId}/progress/{progressId}/review', [ProgressController::class, 'review'])->middleware('role:resident');
    Route::delete('/projects/{projectId}/progress/{progressId}', [ProgressController::class, 'deactivate'])->middleware('role:architect');

    Route::post('/projects/{projectId}/incidents', [IncidentController::class, 'store']);
    Route::get('/projects/{projectId}/incidents', [IncidentController::class, 'index']);
    Route::get('/projects/{projectId}/incidents/{incidentId}/photos/{photoId}', [IncidentController::class, 'photo']);
    Route::post('/projects/{projectId}/incidents/{incidentId}/review', [IncidentController::class, 'review'])->middleware('role:architect');

    Route::post('/projects/{projectId}/expenses', [ExpenseController::class, 'store']);
    Route::get('/projects/{projectId}/expenses/summary', [ExpenseController::class, 'summary'])->middleware('role:architect');
    Route::get('/projects/{projectId}/expenses', [ExpenseController::class, 'index']);
    Route::post('/projects/{projectId}/expenses/{expenseId}/review', [ExpenseController::class, 'review'])->middleware('role:architect');
});
