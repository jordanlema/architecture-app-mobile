<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Budget extends UuidModel
{
    protected $table = 'budgets';

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'projectId');
    }

    public function categories(): HasMany
    {
        return $this->hasMany(BudgetCategory::class, 'budgetId')->orderBy('displayOrder');
    }
}
