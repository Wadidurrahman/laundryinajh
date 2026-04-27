<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Slot;
use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TimeSlotController extends Controller
{
    public function indexForCustomer(Request $request)
    {
        try {
            $nowJakarta = Carbon::now('Asia/Jakarta');
            $todayString = $nowJakarta->format('Y-m-d');

            $rawDate = $request->query('date', $todayString);
            $targetDate = Carbon::parse($rawDate);
            $dateString = $targetDate->format('Y-m-d');

            $dayName = $targetDate->locale('en')->dayName;
            $isToday = ($dateString === $todayString);

            $slots = Slot::where('is_active', true)
                         ->where('day_of_week', $dayName)
                         ->orderBy('start_time', 'asc')
                         ->get();

            $dailySlots = [];
            $currentTime = $nowJakarta->format('H:i:s');

            foreach ($slots as $slot) {
                $bookedCount = Order::whereDate('pickup_date', $dateString)
                                    ->where('slot_id', $slot->id)
                                    ->whereNotIn('status', ['rejected', 'cancelled', 'failed'])
                                    ->count();

                $remainingQuota = $slot->quota - $bookedCount;
                if ($remainingQuota < 0) $remainingQuota = 0;

                $isExpired = false;
                if ($isToday && $currentTime > $slot->end_time) {
                    $isExpired = true;
                }

                $isAvailable = ($remainingQuota > 0) && !$isExpired;
                $isFull = ($remainingQuota === 0);

                $startTime = date('H:i', strtotime($slot->start_time));
                $endTime = date('H:i', strtotime($slot->end_time));

                $dailySlots[] = [
                    'slot_id' => $slot->id,
                    'tanggal_penjemputan' => $dateString,
                    'start_time' => $slot->start_time,
                    'end_time' => $slot->end_time,
                    'time' => "$startTime - $endTime",
                    'label' => $slot->session_name,
                    'quota' => $slot->quota,
                    'sisa_kuota' => $remainingQuota,
                    'is_available' => $isAvailable,
                    'is_full' => $isFull,
                    'is_expired' => $isExpired
                ];
            }

            $groupedSlots = [];
            if (count($dailySlots) > 0) {
                $groupedSlots[] = [
                    'date' => $dateString,
                    'day' => $dayName,
                    'slots' => $dailySlots
                ];
            }

            return response()->json([
                'success' => true,
                'data' => $groupedSlots
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function getWeeklySlots()
    {
        $slots = Slot::orderBy('id')->get();
        return response()->json(['success' => true, 'data' => $slots]);
    }

    public function updateSlotConfig(Request $request)
    {
        $request->validate([
            'slots' => 'required|array',
            'slots.*.id' => 'required|exists:slots,id',
            'slots.*.start_time' => 'required',
            'slots.*.end_time' => 'required',
            'slots.*.quota' => 'required|integer|min:1',
            'slots.*.is_active' => 'boolean',
        ]);

        try {
            DB::transaction(function () use ($request) {
                foreach ($request->slots as $slotData) {
                    Slot::where('id', $slotData['id'])->update([
                        'start_time' => $slotData['start_time'],
                        'end_time' => $slotData['end_time'],
                        'quota' => $slotData['quota'],
                        'is_active' => $slotData['is_active'],
                    ]);
                }
            });

            return response()->json(['success' => true, 'message' => 'Konfigurasi slot berhasil disimpan']);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Gagal update: ' . $e->getMessage()], 500);
        }
    }

    public function getSlotExceptions()
    {
        return response()->json(['success' => true, 'data' => []]);
    }

    public function storeDateException(Request $request)
    {
        return response()->json(['success' => true, 'message' => 'Not implemented']);
    }

    public function destroySlotException($id)
    {
        return response()->json(['success' => true, 'message' => 'Not implemented']);
    }
}
