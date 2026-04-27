<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Order; 

class Billing extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'amount',
        'payment_status',
        'paid_at',
    ];

    // Format Data Otomatis
    protected $casts = [
        'amount' => 'decimal:2', 
        'paid_at' => 'datetime',
    ];

    // Relasi ke Pesanan
    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}