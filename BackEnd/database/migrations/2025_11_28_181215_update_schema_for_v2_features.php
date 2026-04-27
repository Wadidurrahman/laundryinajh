<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
   public function up(): void
{
    // Update users
    Schema::table('users', function (Blueprint $table) {
        if (!Schema::hasColumn('users', 'role')) {
            $table->enum('role', ['admin', 'customer', 'driver'])->default('customer')->after('email');
        }
        if (!Schema::hasColumn('users', 'phone')) {
            $table->string('phone')->nullable()->after('username');
        }
    });

    // Update orders
    Schema::table('orders', function (Blueprint $table) {
        if (!Schema::hasColumn('orders', 'driver_id')) {
            $table->foreignId('driver_id')->nullable()->after('user_id')->constrained('users')->onDelete('set null');
        }
        if (!Schema::hasColumn('orders', 'distance_km')) {
            $table->float('distance_km')->default(0)->after('total_amount');
        }
        if (!Schema::hasColumn('orders', 'delivery_fee')) {
            $table->float('delivery_fee')->default(0)->after('distance_km');
        }
        if (!Schema::hasColumn('orders', 'deadline')) {
            $table->timestamp('deadline')->nullable()->after('status');
        }
        if (!Schema::hasColumn('orders', 'pickup_proof')) {
            $table->string('pickup_proof')->nullable()->after('status');
        }
        if (!Schema::hasColumn('orders', 'rejection_reason')) {
            $table->text('rejection_reason')->nullable()->after('status');
        }
    });

    // Slot templates
    if (!Schema::hasTable('slot_templates')) {
        Schema::create('slot_templates', function (Blueprint $table) {
            $table->id();
            $table->string('username')->nullable();
            $table->time('start_time');
            $table->time('end_time');
            $table->integer('default_quota')->default(10);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }
}

    public function down(): void
    {
        // Rollback logikanya (Hapus kolom yang baru dibuat saja)
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'role')) $table->dropColumn('role');
            if (Schema::hasColumn('users', 'phone')) $table->dropColumn('phone');
        });

        Schema::table('orders', function (Blueprint $table) {
            if (Schema::hasColumn('orders', 'driver_id')) {
                $table->dropForeign(['driver_id']);
                $table->dropColumn('driver_id');
            }
            $table->dropColumn(['distance_km', 'delivery_fee', 'deadline', 'pickup_proof']);
        });
        
        Schema::dropIfExists('slot_templates');
    }
};