<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

abstract class UuidModel extends Model
{
    protected $keyType = 'string';

    public $incrementing = false;

    public $timestamps = false;

    protected $guarded = [];
}
