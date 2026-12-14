<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectIncidentPhoto extends UuidModel
{
    protected $table = 'project_incident_photos';

    protected $hidden = ['data'];

    public function incident(): BelongsTo
    {
        return $this->belongsTo(ProjectIncident::class, 'incidentId');
    }
}
