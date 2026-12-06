<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StokDarah;
use Illuminate\Http\Request;

class StokDarahController extends Controller
{
    private const VALID_TYPES = 'A,B,O,AB';
    private const VALID_STATUSES = 'STOK CUKUP,STOK KURANG,STOK KOSONG';

    public function index()
    {
        return StokDarah::orderBy('created_at', 'desc')->paginate(10);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|string|in:' . self::VALID_TYPES,
            'wb' => 'required|integer|min:0|max:10000',
            'prc' => 'required|integer|min:0|max:10000',
            'tc' => 'required|integer|min:0|max:10000',
            'status' => 'nullable|string|in:' . self::VALID_STATUSES,
        ], [
            'type.in' => 'Golongan darah harus salah satu dari: A, B, O, atau AB.',
            'status.in' => 'Status stok harus salah satu dari: STOK CUKUP, STOK KURANG, atau STOK KOSONG.',
            'wb.max' => 'Jumlah kantong WB maksimal 10.000.',
            'prc.max' => 'Jumlah kantong PRC maksimal 10.000.',
            'tc.max' => 'Jumlah kantong TC maksimal 10.000.',
        ]);

        $validated['status'] = $validated['status'] ?? 'STOK CUKUP';

        $stok = StokDarah::create($validated);
        return response()->json($stok, 201);
    }

    public function show(StokDarah $stokDarah)
    {
        return $stokDarah;
    }

    public function update(Request $request, StokDarah $stokDarah)
    {
        $validated = $request->validate([
            'type' => 'sometimes|string|in:' . self::VALID_TYPES,
            'wb' => 'sometimes|integer|min:0|max:10000',
            'prc' => 'sometimes|integer|min:0|max:10000',
            'tc' => 'sometimes|integer|min:0|max:10000',
            'status' => 'nullable|string|in:' . self::VALID_STATUSES,
        ], [
            'type.in' => 'Golongan darah harus salah satu dari: A, B, O, atau AB.',
            'status.in' => 'Status stok harus salah satu dari: STOK CUKUP, STOK KURANG, atau STOK KOSONG.',
            'wb.max' => 'Jumlah kantong WB maksimal 10.000.',
            'prc.max' => 'Jumlah kantong PRC maksimal 10.000.',
            'tc.max' => 'Jumlah kantong TC maksimal 10.000.',
        ]);

        $stokDarah->update($validated);
        return response()->json($stokDarah);
    }

    public function destroy(StokDarah $stokDarah)
    {
        $stokDarah->delete();
        return response()->json(null, 204);
    }

    // Bulk update all blood stocks at once
    public function bulkUpdate(Request $request)
    {
        $items = $request->validate([
            '*.id' => 'required|integer|exists:stok_darahs,id',
            '*.wb' => 'required|integer|min:0|max:10000',
            '*.prc' => 'required|integer|min:0|max:10000',
            '*.tc' => 'required|integer|min:0|max:10000',
            '*.status' => 'nullable|string|in:' . self::VALID_STATUSES,
        ], [
            '*.id.exists' => 'Data stok darah tidak ditemukan.',
            '*.status.in' => 'Status stok harus salah satu dari: STOK CUKUP, STOK KURANG, atau STOK KOSONG.',
            '*.wb.min' => 'Jumlah kantong WB tidak boleh negatif.',
            '*.prc.min' => 'Jumlah kantong PRC tidak boleh negatif.',
            '*.tc.min' => 'Jumlah kantong TC tidak boleh negatif.',
            '*.wb.max' => 'Jumlah kantong WB maksimal 10.000.',
            '*.prc.max' => 'Jumlah kantong PRC maksimal 10.000.',
            '*.tc.max' => 'Jumlah kantong TC maksimal 10.000.',
        ]);

        foreach ($items as $item) {
            StokDarah::where('id', $item['id'])->update([
                'wb' => (int) $item['wb'],
                'prc' => (int) $item['prc'],
                'tc' => (int) $item['tc'],
                'status' => $item['status'] ?? 'STOK CUKUP',
            ]);
        }

        \App\Services\FonnteService::notifyStokDarahUpdated();

        return response()->json(StokDarah::orderBy('created_at', 'desc')->paginate(10));
    }
}
