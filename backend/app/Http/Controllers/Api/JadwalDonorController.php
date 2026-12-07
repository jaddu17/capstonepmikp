<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JadwalDonor;
use Carbon\Carbon;
use Illuminate\Http\Request;

class JadwalDonorController extends Controller
{
    private const VALID_DAYS = 'Senin,Selasa,Rabu,Kamis,Jumat,Sabtu,Minggu';

    public function index(Request $request)
    {
        $today = Carbon::today('Asia/Jakarta')->toDateString();
        $recentCutoff = Carbon::today('Asia/Jakarta')->subDays(30)->toDateString();

        $status = $request->query('status');
        $days = $request->query('days');
        $perPage = max(1, min(50, (int) $request->query('per_page', 10)));

        $query = JadwalDonor::query();

        if ($status === 'upcoming') {
            $query->where(function ($q) use ($today) {
                $q->where('event_date', '>=', $today)
                  ->orWhereNull('event_date');
            })->orderBy('event_date', 'asc')->orderBy('id', 'asc');
        } elseif ($status === 'history') {
            $query->where('event_date', '<', $today);

            if ($days !== null && is_numeric($days) && (int) $days > 0) {
                $cutoff = Carbon::today('Asia/Jakarta')->subDays((int) $days)->toDateString();
                $query->where('event_date', '>=', $cutoff);
            }

            $query->orderBy('event_date', 'desc')->orderBy('id', 'desc');
        } else {
            $query->orderBy('event_date', 'asc')->orderBy('created_at', 'asc');
        }

        $paginated = $query->paginate($perPage);

        // Ringkasan jumlah (SQL COUNT) untuk badge tab tanpa mengambil seluruh baris data
        $upcomingCount = JadwalDonor::where(function ($q) use ($today) {
            $q->where('event_date', '>=', $today)
              ->orWhereNull('event_date');
        })->count();

        $historyCount = JadwalDonor::where('event_date', '<', $today)->count();

        $historyRecentCount = JadwalDonor::where('event_date', '<', $today)
            ->where('event_date', '>=', $recentCutoff)
            ->count();

        $response = $paginated->toArray();
        $response['counts'] = [
            'upcoming' => $upcomingCount,
            'history' => $historyCount,
            'history_recent' => $historyRecentCount,
        ];

        return response()->json($response);
    }

    public function store(Request $request)
    {
        $messages = [
            'date.required' => 'Kolom tanggal wajib diisi.',
            'date.string' => 'Kolom tanggal harus berupa teks.',
            'date.max' => 'Kolom tanggal maksimal 50 karakter.',
            'event_date.date' => 'Format tanggal tidak valid.',
            'day.required' => 'Kolom hari wajib diisi.',
            'day.string' => 'Kolom hari harus berupa teks.',
            'day.in' => 'Kolom hari harus berupa nama hari yang valid (Senin-Minggu).',
            'instansi.string' => 'Kolom instansi harus berupa teks.',
            'instansi.max' => 'Kolom instansi maksimal 150 karakter.',
            'location.required' => 'Kolom tempat/lokasi wajib diisi.',
            'location.string' => 'Kolom tempat/lokasi harus berupa teks.',
            'location.max' => 'Kolom tempat/lokasi maksimal 150 karakter.',
            'time.required' => 'Kolom waktu wajib diisi.',
            'time.string' => 'Kolom waktu harus berupa teks.',
            'time.max' => 'Kolom waktu maksimal 50 karakter.',
            'quota.string' => 'Kolom kuota harus berupa teks.',
            'quota.max' => 'Kolom kuota maksimal 50 karakter.',
        ];

        $validated = $request->validate([
            'date' => 'required|string|max:50',
            'event_date' => 'nullable|date',
            'day' => 'required|string|max:20|in:' . self::VALID_DAYS,
            'instansi' => 'nullable|string|max:150',
            'location' => 'required|string|max:150',
            'time' => 'required|string|max:50',
            'quota' => 'nullable|string|max:50',
        ], $messages);

        $validated = $this->sanitizeFields($validated);

        if (empty($validated['event_date'])) {
            $validated['event_date'] = JadwalDonor::parseDateToIso($validated['date']);
        }

        $jadwal = JadwalDonor::create($validated);

        \App\Services\FonnteService::notifyNewJadwal($jadwal);

        return response()->json($jadwal, 201);
    }

    public function show(JadwalDonor $jadwalDonor)
    {
        return $jadwalDonor;
    }

    public function update(Request $request, JadwalDonor $jadwalDonor)
    {
        $messages = [
            'date.string' => 'Kolom tanggal harus berupa teks.',
            'date.max' => 'Kolom tanggal maksimal 50 karakter.',
            'event_date.date' => 'Format tanggal tidak valid.',
            'day.string' => 'Kolom hari harus berupa teks.',
            'day.in' => 'Kolom hari harus berupa nama hari yang valid (Senin-Minggu).',
            'instansi.string' => 'Kolom instansi harus berupa teks.',
            'instansi.max' => 'Kolom instansi maksimal 150 karakter.',
            'location.string' => 'Kolom tempat/lokasi harus berupa teks.',
            'location.max' => 'Kolom tempat/lokasi maksimal 150 karakter.',
            'time.string' => 'Kolom waktu harus berupa teks.',
            'time.max' => 'Kolom waktu maksimal 50 karakter.',
            'quota.string' => 'Kolom kuota harus berupa teks.',
            'quota.max' => 'Kolom kuota maksimal 50 karakter.',
        ];

        $validated = $request->validate([
            'date' => 'sometimes|string|max:50',
            'event_date' => 'nullable|date',
            'day' => 'sometimes|string|max:20|in:' . self::VALID_DAYS,
            'instansi' => 'nullable|string|max:150',
            'location' => 'sometimes|string|max:150',
            'time' => 'sometimes|string|max:50',
            'quota' => 'nullable|string|max:50',
        ], $messages);

        $validated = $this->sanitizeFields($validated);

        if (array_key_exists('date', $validated) && empty($validated['event_date'])) {
            $validated['event_date'] = JadwalDonor::parseDateToIso($validated['date']);
        }

        $jadwalDonor->update($validated);
        return response()->json($jadwalDonor);
    }

    public function destroy(JadwalDonor $jadwalDonor)
    {
        $jadwalDonor->delete();
        return response()->json(null, 204);
    }

    /**
     * Bersihkan tag HTML / karakter berbahaya dari kolom teks (SOP Poin 1: Anti-XSS).
     */
    private function sanitizeFields(array $data): array
    {
        foreach (['date', 'day', 'instansi', 'location', 'time', 'quota'] as $field) {
            if (isset($data[$field]) && is_string($data[$field])) {
                $data[$field] = trim(strip_tags($data[$field]));
            }
        }
        return $data;
    }
}
