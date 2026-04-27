<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $guarded = ['id'];
    protected $appends = ['invoice_id', 'payment_proof_url'];

    public function slot()
    {
        return $this->belongsTo(Slot::class, 'slot_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function billing()
    {
        return $this->hasOne(Billing::class);
    }

    public function serviceDetail()
    {
        return $this->belongsTo(Service::class, 'service_id');
    }

    public function getPaymentProofUrlAttribute()
    {
        return $this->payment_proof ? url('storage/' . $this->payment_proof) : null;
    }

    public function getInvoiceIdAttribute()
    {
        return 'INV-' . str_pad($this->id, 5, '0', STR_PAD_LEFT);
    }
}
