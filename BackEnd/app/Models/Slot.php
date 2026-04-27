<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Slot extends Model
{
    use HasFactory;

    protected $table = 'slots';
    
    protected $fillable = [
        'day_of_week', 
        'session_name', 
        'start_time', 
        'end_time', 
        'quota', 
        'is_active'
    ];

    // Format Data Kuota
    protected $casts = [
        'quota' => 'integer',
        'is_active' => 'boolean',
    ];
}