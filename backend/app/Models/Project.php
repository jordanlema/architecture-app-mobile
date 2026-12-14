<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Project extends UuidModel
{
    protected $table = 'projects';

    public $timestamps = true;

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = 'updatedAt';

    protected function casts(): array
    {
        return [
            'startDate' => 'date:Y-m-d',
            'totalBudget' => 'decimal:2',
            'durationDays' => 'integer',
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'ownerId');
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(User::class, 'residentId');
    }

    public function budget(): HasOne
    {
        return $this->hasOne(Budget::class, 'projectId');
    }
}
