<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProgressReport extends UuidModel
{
    protected $table = 'progress_reports';

    protected function casts(): array
    {
        return ['createdAt' => 'immutable_datetime'];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'projectId');
    }

    public function budgetItem(): BelongsTo
    {
        return $this->belongsTo(BudgetItem::class, 'budgetItemId');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'authorId');
    }

    public function versions(): HasMany
    {
        return $this->hasMany(ProgressReportVersion::class, 'reportId')->orderByDesc('versionNumber');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(ProgressReview::class, 'reportId')->orderByDesc('createdAt');
    }
}
