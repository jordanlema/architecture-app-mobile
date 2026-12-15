<?php

namespace Tests\Feature;

use App\Models\Budget;
use App\Models\BudgetCategory;
use App\Models\BudgetItem;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProjectManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_architect_can_create_update_archive_and_restore_a_project(): void
    {
        $architect = $this->architect();
        Sanctum::actingAs($architect);
        $id = $this->postJson('/api/projects', $this->payload())->assertCreated()->json('data.id');

        $this->putJson("/api/projects/{$id}", $this->payload(['name' => 'Obra actualizada']))->assertOk();
        $this->deleteJson("/api/projects/{$id}")->assertOk();
        $this->assertDatabaseHas('projects', ['id' => $id, 'name' => 'Obra actualizada', 'status' => 'archived', 'archivedFromStatus' => 'in_progress']);
        $this->getJson('/api/projects')->assertOk()->assertJsonPath('data.0.status', 'archived');
        $this->getJson("/api/projects/{$id}")->assertNotFound();

        $this->patchJson("/api/projects/{$id}/restore")->assertOk();
        $this->assertDatabaseHas('projects', ['id' => $id, 'status' => 'in_progress', 'archivedFromStatus' => null]);
        $this->getJson("/api/projects/{$id}")->assertOk()->assertJsonPath('data.name', 'Obra actualizada');
    }

    public function test_architect_cannot_manage_another_owners_project(): void
    {
        $owner = $this->architect();
        $other = $this->architect();
        $project = Project::query()->create(['id' => fake()->uuid(), ...$this->payload(), 'ownerId' => $owner->id]);
        Sanctum::actingAs($other);

        $this->putJson("/api/projects/{$project->id}", $this->payload())->assertNotFound();
        $this->deleteJson("/api/projects/{$project->id}")->assertNotFound();
    }

    public function test_resident_return_and_approval_preserve_progress_versions(): void
    {
        $architect = $this->architect();
        $resident = $this->userWithRole('resident');
        $project = Project::query()->create([
            'id' => fake()->uuid(), ...$this->payload(), 'ownerId' => $architect->id, 'residentId' => $resident->id,
        ]);
        $budget = Budget::query()->create(['id' => fake()->uuid(), 'projectId' => $project->id]);
        $category = BudgetCategory::query()->create(['id' => fake()->uuid(), 'name' => 'Estructura', 'displayOrder' => 0, 'budgetId' => $budget->id]);
        $item = BudgetItem::query()->create([
            'id' => fake()->uuid(), 'code' => 'EST-01', 'description' => 'Mampostería', 'unit' => 'm2',
            'quantity' => 30, 'unitPrice' => 10, 'displayOrder' => 0, 'categoryId' => $category->id,
        ]);
        $reportId = fake()->uuid();
        $reportPayload = [
            'id' => $reportId, 'budgetItemId' => $item->id, 'quantity' => 20,
            'recordedAt' => now()->subMinute()->toISOString(), 'notes' => 'Avance inicial',
        ];

        Sanctum::actingAs($architect);
        $this->postJson("/api/projects/{$project->id}/progress", $reportPayload, ['Idempotency-Key' => $reportId])->assertCreated();

        Sanctum::actingAs($resident);
        $this->postJson("/api/projects/{$project->id}/progress/{$reportId}/review", [
            'decision' => 'returned', 'observation' => 'Verificar la cantidad ejecutada.',
        ])->assertCreated();

        Sanctum::actingAs($architect);
        $this->patchJson("/api/projects/{$project->id}/progress/{$reportId}", ['quantity' => 12, 'notes' => 'Cantidad verificada'])->assertOk();

        Sanctum::actingAs($resident);
        $this->postJson("/api/projects/{$project->id}/progress/{$reportId}/review", ['decision' => 'approved'])->assertCreated();
        $history = $this->getJson("/api/projects/{$project->id}/progress/{$reportId}/history")
            ->assertOk()
            ->assertJsonPath('data.quantity', 12)
            ->assertJsonPath('data.versions.0.quantity', 20)
            ->assertJsonPath('data.versions.0.status', 'returned')
            ->assertJsonPath('data.versions.1.quantity', 12)
            ->assertJsonPath('data.versions.1.status', 'approved');
        $this->assertSame($architect->id, $history->json('data.versions.1.createdBy.id'));
    }

    private function architect(): User
    {
        return $this->userWithRole('architect');
    }

    private function userWithRole(string $role): User
    {
        return User::query()->create([
            'id' => fake()->uuid(),
            'email' => fake()->unique()->safeEmail(),
            'fullName' => fake()->name(),
            'password' => 'A-Secure-Password-123!',
            'roles' => [$role],
            'isActive' => true,
        ]);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Obra de prueba',
            'location' => 'Manta, Ecuador',
            'latitude' => -0.95,
            'longitude' => -80.73,
            'client' => 'Cliente de prueba',
            'startDate' => '2026-12-14',
            'durationDays' => 75,
            'totalBudget' => 5000,
        ], $overrides);
    }
}
