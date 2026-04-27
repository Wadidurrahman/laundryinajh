<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\JsonResponse;

class ServiceController extends Controller
{
    public function index(): JsonResponse
    {
        $services = Service::where('is_active', true)->orderBy('price', 'asc')->get();
        return response()->json(['success' => true, 'data' => $services]);
    }

    public function indexForAdmin(): JsonResponse
    {
        // Data for Admin
        $services = Service::orderBy('name')->get();
        return response()->json(['success' => true, 'data' => $services]);
    }

    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|unique:services,name',
            'price' => 'required|integer|min:0',
            'duration' => 'required|integer|min:1',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'is_active' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        // Tambah Layanan Baru
        $service = Service::create($request->all());
        return response()->json(['success' => true, 'data' => $service], 201);
    }

    public function update(Request $request, Service $service): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|unique:services,name,' . $service->id,
            'price' => 'required|integer|min:0',
            'duration' => 'required|integer|min:1',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'is_active' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        // Update Harga (Aman via Snapshot)
        $service->update($request->all());
        return response()->json(['success' => true, 'data' => $service]);
    }

    public function destroy(Service $service)
    {
        // Hapus Layanan
        $service->delete();
        return response()->json(['success' => true, 'message' => 'Service deleted']);
    }
}
