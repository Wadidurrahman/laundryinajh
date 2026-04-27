<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
{
    Schema::table('orders', function (Blueprint $table) {
        if (!Schema::hasColumn('orders', 'rejection_reason')) {
            $table->text('rejection_reason')->nullable()->after('status');
        }
    });
}


    public function down()
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('rejection_reason');
        });
    }
};