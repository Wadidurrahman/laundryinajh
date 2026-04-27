<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'price',
        'description',
        'duration',
        'image',
        'is_active'
    ];

    // Format Data (Casting)
    protected $casts = [
       'price' => 'integer',
        'duration' => 'integer',
        'is_active' => 'boolean',
    ];
}