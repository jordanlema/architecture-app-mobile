<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BudgetItem extends UuidModel
{
    protected $table = 'budget_items';

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:4',
            'unitPrice' => 'decimal:4',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(BudgetCategory::class, 'categoryId');
    }
}
