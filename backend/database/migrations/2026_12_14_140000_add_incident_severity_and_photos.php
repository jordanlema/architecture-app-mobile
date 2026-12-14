<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('project_incidents', function (Blueprint $table): void {
            $table->string('severity', 16)->default('medium');
        });

        Schema::create('project_incident_photos', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('mimeType', 64);
            $table->binary('data');
            $table->integer('displayOrder');
            $table->uuid('incidentId');
            $table->foreign('incidentId')->references('id')->on('project_incidents')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_incident_photos');
        Schema::table('project_incidents', function (Blueprint $table): void {
            $table->dropColumn('severity');
        });
    }
};
