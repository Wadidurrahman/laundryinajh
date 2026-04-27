<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Service;
use App\Models\Billing;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class DriverController extends Controller
{
    // ... (Fungsi getPendingOrders & confirmPickupOrder BIARKAN SAMA, TIDAK BERUBAH) ...
    public function getPendingOrders(Request $request)
    {
        $tasks = Order::with(['user', 'slot'])
                    ->whereIn('status', ['pending', 'ready_delivery'])
                    ->whereNull('driver_id')
                    ->orderBy('id', 'desc')
                    ->get();

        $tasks->transform(function ($order) {
            if (empty($order->service) || $order->service === '-') {
                $serviceData = Service::find($order->service_id);
                $order->service = $serviceData ? $serviceData->name : '-';
            }
            return $order;
        });

        return response()->json(['success' => true, 'data' => $tasks]);
    }

    public function confirmPickupOrder(Request $request, Order $order)
    {
        if ($order->status !== 'pending' && $order->status !== 'ready_delivery') {
            return response()->json(['success' => false, 'message' => 'Pesanan sudah dikonfirmasi atau sedang diproses.'], 409);
        }

        $newStatus = ($order->status === 'pending') ? 'confirmed' : 'delivering';

        $order->update([
            'status' => $newStatus,
            'driver_id' => $request->user()->id
        ]);

        return response()->json(['success' => true, 'message' => 'Pesanan berhasil diambil.']);
    }

    // --- PERBAIKAN UTAMA ADA DI SINI ---
    public function updateStatusToPickedUp(Request $request, Order $order)
    {
        $driverId = $request->user()->id;

        if ($order->driver_id !== $driverId || !in_array($order->status, ['confirmed', 'on_pickup'])) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak valid untuk diselesaikan penjemputannya.'], 403);
        }

        // 1. Validasi Wajib
        $validator = Validator::make($request->all(), [
            'pickup_proof' => 'required|image|mimes:jpeg,png,jpg|max:5120'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Foto bukti penjemputan wajib diupload!',
                'errors' => $validator->errors()
            ], 400);
        }

        // 2. Simpan File
        $path = null;
        if ($request->hasFile('pickup_proof')) {
            $path = $request->file('pickup_proof')->store('pickup_proofs', 'public');
        }

        // 3. FORCE SAVE (Cara Manual)
        // Kita ubah properti satu per satu lalu save(), ini lebih aman daripada update() massal
        $order->status = 'picked_up';
        $order->pickup_proof = $path;
        $order->save();

        return response()->json(['success' => true, 'message' => 'Penjemputan selesai. Status: picked_up.']);
    }

    // ... (Sisa fungsi ke bawah BIARKAN SAMA) ...
    public function submitWeightAndBill(Request $request, Order $order)
    {
        if ($order->status !== 'picked_up') {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak dalam status siap ditimbang.'], 400);
        }

        $validator = Validator::make($request->all(), [
            'weight' => 'required|numeric|min:0.01',
            'service_price' => 'required|integer|min:1',
            'shipping_cost' => 'nullable|integer|min:0'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Validasi gagal.', 'errors' => $validator->errors()], 400);
        }

        $service = Service::where('name', $order->service)->first();
        $basePrice = $request->service_price ?? ($service ? $service->price : 0);

        $subtotal = $request->weight * $basePrice;
        $deliveryFee = $request->shipping_cost ?? $order->delivery_fee;
        $totalAmount = $subtotal + $deliveryFee;

        DB::beginTransaction();
        try {
            $order->update([
                'weight' => $request->weight,
                'service_price' => $basePrice,
                'delivery_fee' => $deliveryFee,
                'total_amount' => $totalAmount,
                'status' => 'awaiting_payment'
            ]);

            Billing::create([
                'order_id' => $order->id,
                'amount' => $totalAmount,
                'payment_status' => 'unpaid'
            ]);

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Timbangan berhasil dikirim. Menunggu pembayaran dari pelanggan.']);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Billing submission failed: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Gagal membuat billing.'], 500);
        }
    }

    public function completeDelivery(Request $request, Order $order)
    {
        $driverId = $request->user()->id;

        if ($order->driver_id !== $driverId) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak. Pesanan bukan tugas Anda.'], 403);
        }

        if (!in_array($order->status, ['ready_delivery', 'delivering', 'on_delivery'])) {
            return response()->json(['success' => false, 'message' => 'Pesanan belum siap diantar atau tidak sedang dalam pengantaran.'], 400);
        }

        $order->status = 'completed';
        $order->save();

        return response()->json(['success' => true, 'message' => 'Pesanan selesai diantar.']);
    }

    public function getMyTasks(Request $request)
    {
        $driverId = $request->user()->id;

        $tasks = Order::where('driver_id', $driverId)
                      ->whereIn('status', [
                          'confirmed',
                          'on_pickup',
                          'picked_up',
                          'awaiting_payment',
                          'rejected',
                          'ready_delivery',
                          'delivering'
                      ])
                      ->with('user')
                      ->orderBy('updated_at', 'desc')
                      ->get();

        $tasks->transform(function ($order) {
            if (empty($order->service) || $order->service === '-') {
                $serviceData = Service::find($order->service_id);
                $order->service = $serviceData ? $serviceData->name : '-';
            }
            return $order;
        });

        return response()->json(['success' => true, 'data' => $tasks]);
    }

    public function getCompletedTasks(Request $request)
    {
        $driverId = $request->user()->id;

        $tasks = Order::where('driver_id', $driverId)
                      ->whereIn('status', ['completed', 'delivered', 'cancelled', 'failed'])
                      ->orderBy('updated_at', 'desc')
                      ->get();

        return response()->json(['success' => true, 'data' => $tasks]);
    }
}
