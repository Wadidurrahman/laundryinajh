<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class OrderPolicy
{
    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Order $order): bool
    {
        // Izinkan aksi HANYA JIKA ID pengguna yang login
        // SAMA DENGAN ID pengguna yang ada di pesanan.
        return $user->id === $order->user_id;
    }

    // Anda bisa mengabaikan fungsi-fungsi lain di bawah ini untuk sekarang
    // ...
}