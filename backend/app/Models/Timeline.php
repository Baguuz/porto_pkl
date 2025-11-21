<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Timeline extends Model
{
    protected $fillable = [
        'date',
        'date_end',
        'title',
        'description',
        'image_url',
        'order',
    ];

    protected $casts = [
        'order' => 'integer',
    ];
}
