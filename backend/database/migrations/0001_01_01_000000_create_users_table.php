<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('users')) {
            return;
        }

        Schema::create('users', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('email', 254)->unique();
            $table->string('fullName', 160);
            $table->string('password');
            $table->jsonb('roles')->default('["resident"]');
            $table->boolean('isActive')->default(true);
            $table->text('mfaSecret')->nullable();
            $table->text('pendingMfaSecret')->nullable();
            $table->boolean('mfaEnabled')->default(false);
            $table->uuid('createdById')->nullable();
            $table->timestampTz('createdAt');
            $table->timestampTz('updatedAt');
        });

        // La FK autorreferencial se agrega después de crear la tabla
        // porque PostgreSQL requiere que la tabla exista antes de referenciarla.
        Schema::table('users', function (Blueprint $table): void {
            $table->foreign('createdById')->references('id')->on('users')->nullOnDelete();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table): void {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        // Existing identity records must never be removed by rolling back this migration.
    }
};
