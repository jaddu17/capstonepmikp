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
     * Mencatat kunjungan halaman publik secara otomatis dan mengembalikan ringkasan counter dari cache.
     * - Whitelist path resmi (SOP Poin 1: mencegah injeksi path palsu/spam)
     * - Daily rotating hash (IP + User-Agent + Tanggal + App Key) agar tidak dapat dilacak lintas hari
     * - Ringkasan di-cache (SOP Poin 5: tidak menghitung ulang seluruh tabel tiap kunjungan)
     */
    public function track(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'path' => 'nullable|string|max:120',
        ]);

        $path = Visitor::normalizePath($validated['path'] ?? '/');

        // Tolak path di luar whitelist halaman publik resmi (termasuk /admin dan path spam)
        if (!Visitor::isAllowedPath($path)) {
            return response()->json([
                'message' => 'Halaman tidak valid untuk pelacakan pengunjung.',
                'errors' => [
                    'path' => ['Rute halaman tidak termasuk halaman publik yang diizinkan.'],
                ],
            ], 422);
        }

        $today = Carbon::today('Asia/Jakarta')->toDateString();
        $ip = $request->ip() ?? 'unknown';
        $userAgent = substr((string) $request->userAgent(), 0, 255);
        $salt = (string) config('app.key', 'pmi-kulon-progo');

        // Sertakan tanggal hari ini ke dalam hash agar pengunjung tidak dapat dilacak dari hari ke hari
        $visitorHash = hash('sha256', "{$ip}|{$userAgent}|{$today}|{$salt}");

        $existing = Visitor::where('visitor_hash', $visitorHash)
            ->where('visit_date', $today)
            ->where('path', $path)
            ->first();

        $isNewVisitorToday = false;

        if ($existing) {
            $existing->increment('views');
        } else {
            // Cek cepat via index apakah pengunjung sudah pernah berkunjung ke halaman lain hari ini
            $alreadyVisitedToday = Visitor::where('visitor_hash', $visitorHash)
                ->where('visit_date', $today)
                ->exists();

            $isNewVisitorToday = !$alreadyVisitedToday;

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
                $isNewVisitorToday = false;
            }
        }

        // Perbarui cache secara ringan tanpa query COUNT/SUM ulang dari seluruh tabel
        $summary = Visitor::incrementCachedSummary($isNewVisitorToday, $today);

        return response()->json($summary);
    }

    /**
     * Mengambil ringkasan jumlah pengunjung untuk counter publik (berbasis cache).
     */
    public function summary(): JsonResponse
    {
        return response()->json(Visitor::getPublicSummary());
    }
}
