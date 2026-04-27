<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Slot;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Order::where('user_id', $user->id)->latest();

        if ($request->has('status') && $request->status != '' && $request->status != 'all') {
            $statuses = explode(',', $request->status);
            $query->whereIn('status', $statuses);
        }

        $orders = $query->paginate($request->limit ?? 10);

        return response()->json([
            'success' => true,
            'data' => $orders->items(),
            'meta' => $orders
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'customer_name' => 'required|string',
            'phone' => 'required|string',
            'service_id' => 'required|exists:services,id',
            'is_walkin' => 'boolean',
            'pickup_date' => 'required_if:is_walkin,false|date',
            'slot_id' => 'required_if:is_walkin,false|exists:slots,id',
            'address' => 'required_if:is_walkin,false',
            'location_lat' => 'nullable',
            'location_lng' => 'nullable',
            'weight' => 'nullable|numeric|min:0',
            'total_amount' => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|in:cash,qris',
            'delivery_fee' => 'nullable|numeric|min:0'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Data tidak valid', 'errors' => $validator->errors()], 400);
        }

        DB::beginTransaction();
        try {
            $user = $request->user();
            $service = Service::findOrFail($request->service_id);
            $isWalkIn = $request->boolean('is_walkin');
            $paymentMethod = $request->input('payment_method', 'qris');

            if ($isWalkIn) {
                $startTime = Carbon::now();
                $pickupDate = $startTime->format('Y-m-d H:i:s');
                $slotId = null;
                $initialStatus = 'processing';
                $storedWeight = $request->weight;
                $storedTotalAmount = $request->total_amount;
                $storedDeliveryFee = 0;
            } else {
                $pickupDate = $request->pickup_date;
                $startTime = Carbon::parse($pickupDate);
                $slotId = $request->slot_id;
                $initialStatus = 'pending';
                $storedWeight = 0;

                $storedDeliveryFee = $request->delivery_fee ?? 0;
                $storedTotalAmount = $storedDeliveryFee;
                $paymentMethod = 'qris';

                $bookedCount = Order::where('pickup_date', $pickupDate)
                                    ->where('slot_id', $slotId)
                                    ->where('status', '!=', 'rejected')
                                    ->count();

                $slotInfo = Slot::find($slotId);

                if ($bookedCount >= $slotInfo->quota) {
                    return response()->json(['success' => false, 'message' => 'Slot waktu penuh!'], 400);
                }
            }

            $deadline = $startTime->copy()->addHours($service->duration);

            $order = Order::create([
                'user_id' => $user->id,
                'customer_name' => $request->customer_name,
                'phone' => $request->phone,
                'service_id' => $service->id,
                'service' => $service->name,
                'service_price' => $service->price,
                'weight' => $storedWeight,
                'total_amount' => $storedTotalAmount,
                'delivery_fee' => $storedDeliveryFee,
                'payment_method' => $paymentMethod,
                'is_walkin' => $isWalkIn,
                'status' => $initialStatus,
                'address' => $isWalkIn ? 'Walk-in Customer' : $request->address,
                'location_lat' => $request->location_lat,
                'location_lng' => $request->location_lng,
                'pickup_date' => $pickupDate,
                'deadline' => $deadline,
                'slot_id' => $slotId,
            ]);

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Pesanan berhasil dibuat', 'data' => $order]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error($e->getMessage());
            return response()->json(['success' => false, 'message' => 'Gagal: ' . $e->getMessage()], 500);
        }
    }

    public function pay(Request $request, $id)
    {
        $request->validate(['payment_proof' => 'required|image|max:2048']);
        $order = Order::findOrFail($id);

        $allowedStatuses = ['awaiting_payment', 'rejected'];
        if (!in_array($order->status, $allowedStatuses)) {
             return response()->json(['success' => false, 'message' => "Pesanan belum siap."], 400);
        }

        if ($request->hasFile('payment_proof')) {
            if ($order->payment_proof) {
                Storage::disk('public')->delete($order->payment_proof);
            }

            $path = $request->file('payment_proof')->store('payment_proofs', 'public');

            $order->update([
                'payment_proof' => $path,
                'status' => 'awaiting_verification',
                'rejection_reason' => null
            ]);

            return response()->json(['success' => true, 'message' => 'Bukti berhasil diupload.']);
        }
        return response()->json(['success' => false, 'message' => 'Gagal upload file'], 400);
    }

    public function trackOrderPublic(Request $request)
    {
        $rawInput = $request->query('order_id');
        if (!$rawInput) return response()->json(['success' => false, 'message' => 'Masukkan Nomor Invoice']);

        $cleanId = preg_replace('/[^0-9]/', '', $rawInput);

        $order = Order::with('driver')->find($cleanId);

        if ($order) {
            $rawName = $order->customer_name ?? 'Pelanggan';
            $maskedName = strlen($rawName) > 3 ? substr($rawName, 0, 3) . '***' : $rawName . '***';

            $serviceName = $order->service;
            if (empty($serviceName) || $serviceName === '-') {
                $serviceData = Service::find($order->service_id);
                $serviceName = $serviceData ? $serviceData->name : '-';
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $order->invoice_id,
                    'original_id' => $order->id,
                    'status' => $order->status,
                    'customer_name' => $maskedName,
                    'service' => $serviceName,
                    'total_amount' => $order->total_amount,
                    'deadline' => $order->deadline,
                    'pickup_proof' => $order->pickup_proof,
                    'delivery_proof' => $order->delivery_proof,
                    'driver' => $order->driver ? [
                        'name' => $order->driver->name,
                        'plate_number' => $order->driver->plate_number ?? '-'
                    ] : null
                ]
            ]);
        }
        return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan']);
    }

    public function driverConfirm(Request $request, $id)
    {
        $order = Order::findOrFail($id);

        $order->update([
            'status' => 'confirmed',
            'driver_id' => $request->user()->id
        ]);
        return response()->json(['success' => true, 'message' => 'Pesanan diambil driver']);
    }

    public function driverPickup($id)
    {
        $order = Order::findOrFail($id);
        $order->update(['status' => 'picked_up']);
        return response()->json(['success' => true, 'message' => 'Pesanan dijemput']);
    }

    public function sendBill(Request $request, $id)
    {
        $request->validate(['weight' => 'required|numeric|min:0.1','delivery_fee' => 'nullable|numeric|min:0']);
        $order = Order::findOrFail($id);

        $deliveryFee = $request->input('delivery_fee', 0);

        $serviceTotal = $order->service_price * $request->weight;
        $grandTotal = $serviceTotal + $deliveryFee;

        $order->update([
            'weight' => $request->weight,
            'delivery_fee' => $deliveryFee,
            'total_amount' => $grandTotal,
            'status' => 'awaiting_payment'
        ]);

        return response()->json(['success' => true, 'message' => 'Tagihan dikirim sukses']);
    }

    public function completeOrder(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'delivery_proof' => 'required|image|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Foto bukti pengantaran wajib diupload!'], 400);
        }

        $order = Order::find($id);

        if (!$order) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $allowedStatuses = ['ready_delivery', 'picked_up', 'delivering'];
        if (!in_array($order->status, $allowedStatuses)) {
             if ($order->status === 'completed') {
                return response()->json(['success' => true, 'message' => 'Sudah selesai sebelumnya']);
             }
             return response()->json([
                'success' => false,
                'message' => 'Pesanan belum siap diantar (Status: ' . $order->status . ')'
             ], 400);
        }

        if ($order->driver_id && $order->driver_id != $request->user()->id) {
             return response()->json(['success' => false, 'message' => 'Pesanan ini milik driver lain.'], 403);
        }

        if ($request->hasFile('delivery_proof')) {
            $path = $request->file('delivery_proof')->store('delivery_proofs', 'public');
            $order->delivery_proof = $path;
        }

        $order->status = 'completed';
        $order->save();

        return response()->json([
            'success' => true,
            'message' => 'Pesanan selesai & bukti tersimpan.',
            'data' => $order
        ]);
    }

    public function indexForAdmin(Request $request)
    {
        $query = Order::with(['user', 'serviceDetail'])->latest();

        if ($request->has('status') && $request->status != 'all') {
            $query->where('status', $request->status);
        }

        $orders = $query->paginate($request->limit ?? 10);

        foreach ($orders as $order) {
            if (empty($order->service) || $order->service === '-') {
                $order->service = $order->serviceDetail ? $order->serviceDetail->name : '-';
            }
        }

        return response()->json([
            'success' => true,
            'data' => $orders->items(),
            'meta' => $orders
        ]);
    }

    public function verifyPayment(Request $request, $id)
    {
        $order = Order::findOrFail($id);
        $order->update(['status' => 'processing']);
        return response()->json(['success' => true, 'message' => 'Pembayaran diverifikasi']);
    }

    public function rejectPayment(Request $request, $id)
    {
        $request->validate([
            'reason' => 'required|string|max:255',
        ]);

        $order = Order::findOrFail($id);

        $allowedStatuses = ['pending', 'awaiting_payment', 'awaiting_verification'];
        if (!in_array($order->status, $allowedStatuses)) {
            return response()->json(['message' => 'Pesanan tidak valid.'], 400);
        }

        $order->status = 'rejected';
        $order->rejection_reason = $request->input('reason');
        $order->save();

        return response()->json(['success' => true, 'message' => 'Pesanan berhasil ditolak.'], 200);
    }

    public function advanceStatus(Request $request, $id)
    {
        $order = Order::findOrFail($id);

        if ($order->status !== 'processing') {
             return response()->json(['success' => false, 'message' => "Belum siap antar."], 400);
        }

        if ($order->is_walkin) {
            $order->update(['status' => 'completed']);
            $msg = 'Pesanan Walk-in selesai.';
        } else {
            $order->update(['status' => 'ready_delivery']);
            $msg = 'Status siap antar.';
        }

        return response()->json(['success' => true, 'message' => $msg]);
    }

    public function setCompleted(Order $order)
    {
        if ($order->is_walkin == 0) {
            return response()->json([
                'success' => false,
                'message' => 'Gunakan akun Driver.'
            ], 403);
        }

        if ($order->status === 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan sudah selesai.'
            ], 409);
        }

        $order->update([
            'status' => 'completed',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pesanan selesai.',
            'data' => $order
        ]);
    }

    public function cancelOrder(Request $request, $id)
    {
        try {
            $order = Order::findOrFail($id);
            $user = $request->user();

            if ($user->role === 'customer') {
                if ($order->status !== 'pending') {
                    return response()->json([
                        'success' => false,
                        'message' => 'Tidak bisa dibatalkan.'
                    ], 400);
                }
            }

            if (in_array($order->status, ['completed', 'cancelled', 'rejected'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Sudah tidak aktif.'
                ], 400);
            }

            $order->update([
                'status' => 'cancelled'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Pesanan berhasil dibatalkan.',
                'data' => $order
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
}
