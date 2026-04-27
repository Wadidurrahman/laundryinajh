<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Carbon;
use Exception;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller
{
    public function getRecapAndStats(Request $request)
    {
        try {
            $today = Carbon::now();
            $startOfMonth = $today->copy()->startOfMonth();
            $endOfLastMonth = $today->copy()->subMonthNoOverflow()->endOfMonth();
            $startOfLastMonth = $today->copy()->subMonthNoOverflow()->startOfMonth();

            // Filter: Hanya Order Selesai
            $validRevenueStatuses = ['delivered', 'completed'];

            $totalOrders = Order::count();
            
            // Order Sedang Proses
            $pendingOrdersCount = Order::whereIn('status', ['pending', 'awaiting_payment', 'awaiting_verification', 'processing', 'picked_up', 'ready_delivery', 'on_pickup'])->count(); 
            
            // Sum: Total Pendapatan
            $totalRevenue = Order::whereIn('status', $validRevenueStatuses)->sum('total_amount'); 
            
            // Count: Pelanggan Baru (30 Hari)
            $newCustomers = User::where('role', 'customer')
                            ->where('created_at', '>=', Carbon::now()->subDays(30))
                            ->count();

            $todayOrders = Order::whereDate('created_at', $today)->count();

            // Sum: Pendapatan Bulan Ini
            $revenueThisMonth = Order::whereIn('status', $validRevenueStatuses)
                                     ->whereBetween('updated_at', [$startOfMonth, $today])
                                     ->sum('total_amount');
            
            // Count: Selesai Bulan Ini
            $ordersCompletedThisMonth = Order::whereIn('status', $validRevenueStatuses)
                                            ->whereBetween('updated_at', [$startOfMonth, $today])
                                            ->count();

           
           
            $ordersRejectedThisMonth = Order::where('status', 'rejected') 
                                            ->whereBetween('updated_at', [$startOfMonth, $today])
                                            ->count();
            
            $revenueLastMonth = Order::whereIn('status', $validRevenueStatuses)
                                   ->whereBetween('updated_at', [$startOfLastMonth, $endOfLastMonth])
                                   ->sum('total_amount');
            
            $data = [
                'total_orders' => $totalOrders,
                'today_orders' => $todayOrders,
                'active_process' => $pendingOrdersCount,
                'total_revenue' => (int) $totalRevenue,
                'new_customers' => $newCustomers,
                'stats' => [
                    'pending_orders' => $pendingOrdersCount,
                    'revenue_this_month' => (int) $revenueThisMonth,
                    'revenue_last_month' => (int) $revenueLastMonth,
                ],
                'monthly_recap' => [
                    'orders_completed' => $ordersCompletedThisMonth,
                  
                    'orders_cancelled' => $ordersRejectedThisMonth, 
                ]
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);

        } catch (Exception $e) {
            Log::error('Error in DashboardController@getRecapAndStats: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Gagal memuat data rekapitulasi.'
            ], 500);
        }
    }

    public function getDrivers()
    {
        try {
            // Get: Data Semua Driver
            $drivers = User::where('role', 'driver')
                           ->select('id', 'username as name') 
                           ->get();

            return response()->json([
                'success' => true,
                'data' => $drivers
            ]);
        } catch (Exception $e) {
            return response()->json(['success' => false], 500);
        }
    }
}