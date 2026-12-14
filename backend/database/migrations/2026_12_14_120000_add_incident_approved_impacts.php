<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('project_incidents', function (Blueprint $table): void {
            $table->decimal('approvedUnitPrice', 14, 4)->nullable();
            $table->unsignedInteger('approvedAdditionalDays')->default(0);
        });

        DB::statement('UPDATE project_incidents AS incidents SET "approvedUnitPrice" = items."unitPrice" FROM budget_items AS items WHERE incidents."budgetItemId" = items.id AND incidents.status = ?', ['budgeted']);
    }

    public function down(): void
    {
        Schema::table('project_incidents', function (Blueprint $table): void {
            $table->dropColumn(['approvedUnitPrice', 'approvedAdditionalDays']);
        });
    }
};
