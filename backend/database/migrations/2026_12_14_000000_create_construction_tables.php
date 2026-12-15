<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $this->normalizeRoles();
        $this->createProjects();
        $this->createBudgets();
        $this->createBudgetCategories();
        $this->createBudgetItems();
        $this->createProgressReports();
        $this->createProgressVersions();
        $this->createProgressReviews();
        $this->createProgressPhotos();
        $this->createIncidents();
        $this->createExpenses();
        $this->createExpenseReviews();
        $this->createMfaChallenges();
    }

    public function down(): void
    {
        // These tables may contain pre-existing construction data; rollback is forward-only.
    }

    private function normalizeRoles(): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql' || ! Schema::hasTable('users') || ! Schema::hasColumn('users', 'roles')) {
            return;
        }

        $column = DB::selectOne("SELECT data_type FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'users' AND column_name = 'roles'");
        if (($column->data_type ?? null) === 'ARRAY') {
            DB::statement('ALTER TABLE "users" ALTER COLUMN "roles" TYPE jsonb USING to_jsonb("roles"::text[])');
        }
    }

    private function createProjects(): void
    {
        if (Schema::hasTable('projects')) {
            return;
        }

        Schema::create('projects', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('name', 160);
            $table->string('location', 200);
            $table->string('client', 160);
            $table->date('startDate');
            $table->integer('durationDays');
            $table->decimal('totalBudget', 14, 2);
            $table->string('status', 32)->default('in_progress');
            $table->uuid('ownerId');
            $table->uuid('residentId')->nullable();
            $table->timestampTz('createdAt');
            $table->timestampTz('updatedAt');
            $table->foreign('ownerId')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('residentId')->references('id')->on('users')->nullOnDelete();
        });
    }

    private function createBudgets(): void
    {
        if (Schema::hasTable('budgets')) {
            return;
        }

        Schema::create('budgets', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->uuid('projectId')->unique();
            $table->foreign('projectId')->references('id')->on('projects')->cascadeOnDelete();
        });
    }

    private function createBudgetCategories(): void
    {
        if (Schema::hasTable('budget_categories')) {
            return;
        }

        Schema::create('budget_categories', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('name', 120);
            $table->integer('displayOrder');
            $table->uuid('budgetId');
            $table->foreign('budgetId')->references('id')->on('budgets')->cascadeOnDelete();
        });
    }

    private function createBudgetItems(): void
    {
        if (Schema::hasTable('budget_items')) {
            return;
        }

        Schema::create('budget_items', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('code', 80)->nullable();
            $table->string('description', 240);
            $table->string('unit', 20);
            $table->decimal('quantity', 14, 4);
            $table->decimal('unitPrice', 14, 4);
            $table->integer('displayOrder');
            $table->uuid('categoryId');
            $table->foreign('categoryId')->references('id')->on('budget_categories')->cascadeOnDelete();
        });
    }

    private function createProgressReports(): void
    {
        if (Schema::hasTable('progress_reports')) {
            return;
        }

        Schema::create('progress_reports', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->char('payloadHash', 64);
            $table->uuid('projectId');
            $table->uuid('budgetItemId');
            $table->uuid('authorId');
            $table->timestampTz('createdAt');
            $table->foreign('projectId')->references('id')->on('projects')->cascadeOnDelete();
            $table->foreign('budgetItemId')->references('id')->on('budget_items')->restrictOnDelete();
            $table->foreign('authorId')->references('id')->on('users')->restrictOnDelete();
        });
    }

    private function createProgressVersions(): void
    {
        if (Schema::hasTable('progress_report_versions')) {
            return;
        }

        Schema::create('progress_report_versions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->integer('versionNumber');
            $table->decimal('quantity', 14, 4);
            $table->timestampTz('recordedAt');
            $table->text('notes')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('status', 32)->default('pending');
            $table->text('observation')->nullable();
            $table->text('changeReason')->nullable();
            $table->uuid('reviewedById')->nullable();
            $table->uuid('createdById');
            $table->timestampTz('reviewedAt')->nullable();
            $table->uuid('reportId');
            $table->timestampTz('createdAt');
            $table->unique(['reportId', 'versionNumber']);
            $table->foreign('reviewedById')->references('id')->on('users')->nullOnDelete();
            $table->foreign('createdById')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('reportId')->references('id')->on('progress_reports')->cascadeOnDelete();
        });
    }

    private function createProgressReviews(): void
    {
        if (Schema::hasTable('progress_reviews')) {
            return;
        }

        Schema::create('progress_reviews', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('action', 40);
            $table->text('observation')->nullable();
            $table->uuid('reportId');
            $table->uuid('versionId');
            $table->uuid('reviewerId');
            $table->timestampTz('createdAt');
            $table->foreign('reportId')->references('id')->on('progress_reports')->cascadeOnDelete();
            $table->foreign('versionId')->references('id')->on('progress_report_versions')->restrictOnDelete();
            $table->foreign('reviewerId')->references('id')->on('users')->restrictOnDelete();
        });
    }

    private function createProgressPhotos(): void
    {
        if (Schema::hasTable('progress_photos')) {
            return;
        }

        Schema::create('progress_photos', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('mimeType', 64);
            $table->binary('data');
            $table->integer('displayOrder');
            $table->uuid('versionId');
            $table->foreign('versionId')->references('id')->on('progress_report_versions')->cascadeOnDelete();
        });
    }

    private function createIncidents(): void
    {
        if (Schema::hasTable('project_incidents')) {
            return;
        }

        Schema::create('project_incidents', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('title', 160);
            $table->text('reason');
            $table->date('discoveredAt');
            $table->string('proposedCategory', 120);
            $table->string('proposedDescription', 240);
            $table->string('unit', 20);
            $table->decimal('quantity', 14, 4);
            $table->string('status', 32)->default('reported');
            $table->text('reviewObservation')->nullable();
            $table->uuid('projectId');
            $table->uuid('reportedById');
            $table->uuid('reviewedById')->nullable();
            $table->uuid('budgetItemId')->nullable();
            $table->timestampTz('createdAt');
            $table->timestampTz('reviewedAt')->nullable();
            $table->foreign('projectId')->references('id')->on('projects')->cascadeOnDelete();
            $table->foreign('reportedById')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('reviewedById')->references('id')->on('users')->nullOnDelete();
            $table->foreign('budgetItemId')->references('id')->on('budget_items')->restrictOnDelete();
        });
    }

    private function createExpenses(): void
    {
        if (Schema::hasTable('expenses')) {
            return;
        }

        Schema::create('expenses', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('description', 240);
            $table->string('vendor', 180)->nullable();
            $table->decimal('amount', 14, 2);
            $table->date('spentAt');
            $table->string('status', 32)->default('pending');
            $table->text('reviewObservation')->nullable();
            $table->uuid('projectId');
            $table->uuid('budgetCategoryId');
            $table->uuid('createdById');
            $table->uuid('reviewedById')->nullable();
            $table->timestampTz('createdAt');
            $table->timestampTz('reviewedAt')->nullable();
            $table->foreign('projectId')->references('id')->on('projects')->cascadeOnDelete();
            $table->foreign('budgetCategoryId')->references('id')->on('budget_categories')->restrictOnDelete();
            $table->foreign('createdById')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('reviewedById')->references('id')->on('users')->nullOnDelete();
        });
    }

    private function createExpenseReviews(): void
    {
        if (Schema::hasTable('expense_reviews')) {
            return;
        }

        Schema::create('expense_reviews', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->uuid('expenseId');
            $table->uuid('reviewerId');
            $table->string('decision', 32);
            $table->text('observation')->nullable();
            $table->timestampTz('createdAt');
            $table->foreign('expenseId')->references('id')->on('expenses')->cascadeOnDelete();
            $table->foreign('reviewerId')->references('id')->on('users')->restrictOnDelete();
        });
    }

    private function createMfaChallenges(): void
    {
        if (Schema::hasTable('mfa_challenges')) {
            return;
        }

        Schema::create('mfa_challenges', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->char('tokenHash', 64)->unique();
            $table->uuid('userId');
            $table->timestampTz('expiresAt');
            $table->timestampTz('createdAt');
            $table->foreign('userId')->references('id')->on('users')->cascadeOnDelete();
        });
    }
};
