<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProgressReview extends UuidModel
{
    protected $table = 'progress_reviews';

    protected function casts(): array
    {
        return ['createdAt' => 'immutable_datetime'];
    }

    public function report(): BelongsTo
    {
        return $this->belongsTo(ProgressReport::class, 'reportId');
    }

    public function version(): BelongsTo
    {
        return $this->belongsTo(ProgressReportVersion::class, 'versionId');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewerId');
    }
}
