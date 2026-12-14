<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProgressReportVersion extends UuidModel
{
    protected $table = 'progress_report_versions';

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:4',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'recordedAt' => 'immutable_datetime',
            'reviewedAt' => 'immutable_datetime',
            'createdAt' => 'immutable_datetime',
        ];
    }

    public function report(): BelongsTo
    {
        return $this->belongsTo(ProgressReport::class, 'reportId');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'createdById');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewedById');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(ProgressPhoto::class, 'versionId')->orderBy('displayOrder');
    }
}
