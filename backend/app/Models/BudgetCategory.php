<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BudgetCategory extends UuidModel
{
    protected $table = 'budget_categories';

    public function budget(): BelongsTo
    {
        return $this->belongsTo(Budget::class, 'budgetId');
    }

    public function items(): HasMany
    {
        return $this->hasMany(BudgetItem::class, 'categoryId')->orderBy('displayOrder');
    }
}
