<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExpenseReview extends UuidModel
{
    protected $table = 'expense_reviews';

    protected function casts(): array
    {
        return ['createdAt' => 'immutable_datetime'];
    }

    public function expense(): BelongsTo
    {
        return $this->belongsTo(Expense::class, 'expenseId');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewerId');
    }
}
