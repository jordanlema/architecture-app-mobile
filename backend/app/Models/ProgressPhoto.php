<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProgressPhoto extends UuidModel
{
    protected $table = 'progress_photos';

    protected $hidden = ['data'];

    public function version(): BelongsTo
    {
        return $this->belongsTo(ProgressReportVersion::class, 'versionId');
    }
}
