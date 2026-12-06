<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Visitor;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VisitorController extends Controller
{
    /**
     * Mencatat kunjungan halaman publik secara otomatis dan mengembalikan ringkasan counter.
     * Menggunakan hash anonim (IP + User-Agent + App Key) sehingga privasi pengguna tetap aman
     * dan refresh berulang di hari yang sama tetap dihitung 1 pengunjung unik.
     */
    public function track(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'path' => 'nullable|string|max:120',
        ]);

        $path = Visitor::normalizePath($validated['path'] ?? '/');

        // Jangan catat halaman internal admin
        if (str_starts_with($path, '/admin')) {
            return response()->json(Visitor::getPublicSummary());
        }

        $today = Carbon::today('Asia/Jakarta')->toDateString();
        $ip = $request->ip() ?? 'unknown';
        $userAgent = substr((string) $request->userAgent(), 0, 255);
        $salt = (string) config('app.key', 'pmi-kulon-progo');

        $visitorHash = hash('sha256', "{$ip}|{$userAgent}|{$salt}");

        $existing = Visitor::where('visitor_hash', $visitorHash)
            ->where('visit_date', $today)
            ->where('path', $path)
            ->first();

        if ($existing) {
            $existing->increment('views');
        } else {
            try {
                Visitor::create([
                    'visitor_hash' => $visitorHash,
                    'visit_date' => $today,
                    'path' => $path,
                    'views' => 1,
                ]);
            } catch (\Illuminate\Database\QueryException $e) {
                // Tangani race condition saat 2 request identik masuk bersamaan
                Visitor::where('visitor_hash', $visitorHash)
                    ->where('visit_date', $today)
                    ->where('path', $path)
                    ->increment('views');
            }
        }

        return response()->json(Visitor::getPublicSummary());
    }

    /**
     * Mengambil ringkasan jumlah pengunjung untuk counter publik (tanpa mencatat kunjungan baru).
     */
    public function summary(): JsonResponse
    {
        return response()->json(Visitor::getPublicSummary());
    }
}
