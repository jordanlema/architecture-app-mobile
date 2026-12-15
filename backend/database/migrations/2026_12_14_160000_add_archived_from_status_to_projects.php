<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('projects', 'archivedFromStatus')) {
            return;
        }

        Schema::table('projects', function (Blueprint $table): void {
            $table->string('archivedFromStatus', 32)->nullable();
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('projects', 'archivedFromStatus')) {
            return;
        }

        Schema::table('projects', function (Blueprint $table): void {
            $table->dropColumn('archivedFromStatus');
        });
    }
};
