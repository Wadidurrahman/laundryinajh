<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\TimeSlotController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\DriverController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/


Route::prefix('auth')->controller(AuthController::class)->group(function () {
    Route::post('/register', 'register');
    Route::post('/login', 'login');
    Route::post('/check-user', 'checkUser');
    Route::post('/reset-password', 'resetPassword');
});

Route::get('/public/track-order', [OrderController::class, 'trackOrderPublic']);
Route::get('/public/shop-profile', [SettingController::class, 'getProfile']);


// --- PROTECTED ROUTES ---
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/profile', [AuthController::class, 'profile']);
    Route::get('/services-list', [ServiceController::class, 'index']);

    // ROUTE ADMIN
    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/dashboard/stats', [DashboardController::class, 'getRecapAndStats']);
        Route::get('/drivers', [DashboardController::class, 'getDrivers']);
        Route::get('/users/check-phone', [OrderController::class, 'checkPhone']);
        Route::post('/orders', [OrderController::class, 'store']);

        Route::controller(TimeSlotController::class)->prefix('slots')->group(function () {
            Route::get('/', 'getWeeklySlots');
            Route::post('/', 'updateSlotConfig');
            Route::get('/exceptions', 'getSlotExceptions');
            Route::post('/exceptions', 'storeDateException');
            Route::delete('/exceptions/{id}', 'destroySlotException');
        });

        Route::controller(OrderController::class)->prefix('orders')->group(function () {
            Route::get('/', 'indexForAdmin');
            Route::post('/{order}/verify-payment', 'verifyPayment');
            Route::post('/{order}/advance-status', 'advanceStatus');
            Route::post('/{order}/set-completed', 'setCompleted');
            Route::post('/{order}/reject-payment', 'rejectPayment');
            Route::post('/{id}/cancel', 'cancelOrder');
        });

        Route::apiResource('services', ServiceController::class);

        Route::controller(SettingController::class)->prefix('settings')->group(function () {
            Route::get('/profile', 'getProfile');
            Route::post('/profile', 'updateProfile');
            Route::post('/qris', 'updateQris');
            Route::get('/payment-info', 'getPaymentInfo');
        });
    });


    Route::prefix('customer')->middleware('role:customer')->group(function () {
        Route::get('/services', [ServiceController::class, 'index']);
        Route::get('/timeslots', [TimeSlotController::class, 'indexForCustomer']);
        Route::get('/payment-info', [SettingController::class, 'getPaymentInfo']);

        Route::controller(OrderController::class)->prefix('orders')->group(function () {
            Route::get('/', 'index');
            Route::post('/', 'store');
            Route::post('/{id}/pay', 'pay');
            Route::post('/{id}/cancel', 'cancelOrder');
        });
    });

    // ROUTE DRIVER (Ini yang diperbaiki agar tidak error)
    Route::prefix('driver')->middleware('role:driver')->group(function () {
        Route::get('/services', [ServiceController::class, 'index']);
        Route::get('/pesanan/pending', [DriverController::class, 'getPendingOrders']);
        Route::get('/pesanan/tugassaya', [DriverController::class, 'getMyTasks']);
        Route::get('/pesanan/history', [DriverController::class, 'getCompletedTasks']);
        Route::post('/pesanan/{order}/confirm', [DriverController::class, 'confirmPickupOrder']);
        Route::post('/pesanan/{order}/picked-up', [DriverController::class, 'updateStatusToPickedUp']);
        Route::post('/orders/{order}/billing', [DriverController::class, 'submitWeightAndBill']);
        Route::post('/pesanan/{id}/selesai-antar', [OrderController::class, 'completeOrder']);
    });
});
