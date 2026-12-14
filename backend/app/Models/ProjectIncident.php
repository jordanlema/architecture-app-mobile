<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectIncident extends UuidModel
{
    protected $table = 'project_incidents';

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:4',
            'approvedUnitPrice' => 'decimal:4',
            'approvedAdditionalDays' => 'integer',
            'discoveredAt' => 'date:Y-m-d',
            'createdAt' => 'immutable_datetime',
            'reviewedAt' => 'immutable_datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'projectId');
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reportedById');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewedById');
    }

    public function budgetItem(): BelongsTo
    {
        return $this->belongsTo(BudgetItem::class, 'budgetItemId');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(ProjectIncidentPhoto::class, 'incidentId')
            ->select(['id', 'incidentId', 'displayOrder']);
    }
}
