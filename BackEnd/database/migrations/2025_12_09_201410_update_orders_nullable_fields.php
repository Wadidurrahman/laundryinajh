<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('orders', function (Blueprint $table) {
            // Agar tidak error saat Walk-in (tanpa peta/alamat)
            $table->string('address')->nullable()->change();
            $table->decimal('location_lat', 10, 8)->nullable()->change();
            $table->decimal('location_lng', 11, 8)->nullable()->change();
            
            // Kolom penanda tipe pesanan
            if (!Schema::hasColumn('orders', 'is_walkin')) {
                $table->boolean('is_walkin')->default(false)->after('status');
            }
        });
    }

    public function down()
    {
        // Rollback (Opsional)
    }
};