<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\Setting;

class SettingController extends Controller
{
    public function getProfile()
    {
        $settings = Setting::pluck('value', 'key')->toArray();

        $defaults = [
            'store_name' => '',
            'store_phone' => '',
            'store_address' => '',
            'store_latitude' => '',
            'store_longitude' => '',
            'qris_image_path' => null,
        ];

        $data = array_merge($defaults, $settings);

        $data['qris_image_url'] = $data['qris_image_path']
            ? asset('storage/' . $data['qris_image_path'])
            : null;

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    public function updateProfile(Request $request)
    {

        $allowedKeys = [
            'store_name',
            'store_phone',
            'store_address',
            'store_latitude',
            'store_longitude',
        ];


        foreach ($allowedKeys as $key) {
            if ($request->has($key)) {
                Setting::updateOrCreate(
                    ['key' => $key],
                    ['value' => $request->input($key)]
                );
            }
        }

        // Upload QRIS Baru
        if ($request->hasFile('qris_image')) {
            $path = $request->file('qris_image')->store('qris', 'public');

            Setting::updateOrCreate(
                ['key' => 'qris_image_path'],
                ['value' => $path]
            );
        }

        return response()->json(['success' => true, 'message' => 'Profil berhasil diupdate']);
    }

    public function updateQris(Request $request)
    {
        $request->validate(['qris_image' => 'required|image|max:2048']);

        if ($request->hasFile('qris_image')) {
            $path = $request->file('qris_image')->store('qris', 'public');
            Setting::updateOrCreate(['key' => 'qris_image_path'], ['value' => $path]);
            return response()->json(['success' => true, 'message' => 'QRIS diperbarui.']);
        }
        return response()->json(['success' => false, 'message' => 'File required'], 400);
    }

    public function getPaymentInfo()
    {
        $qrisPath = Setting::where('key', 'qris_image_path')->value('value');
        $url = $qrisPath ? asset('storage/' . $qrisPath) : null;

        return response()->json([
            'success' => true,
            'data' => ['qris_image_url' => $url]
        ]);
    }

    public function getQrisImage()
    {
        $qrisPath = Setting::where('key', 'qris_image_path')->value('value');
        if (!$qrisPath || !Storage::disk('public')->exists($qrisPath)) abort(404);
        return response()->file(storage_path('app/public/' . $qrisPath));
    }
}
