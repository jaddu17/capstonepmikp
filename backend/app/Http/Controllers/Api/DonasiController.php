<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donasi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DonasiController extends Controller
{
    private function applyPeriodFilters($query, Request $request): void
    {
        $year = trim((string) $request->query('year', ''));
        if (preg_match('/^\d{4}$/', $year)) {
            $query->whereYear('created_at', (int) $year);
        }

        $month = trim((string) $request->query('month', ''));
        if (preg_match('/^(0?[1-9]|1[0-2])$/', $month)) {
            $query->whereMonth('created_at', (int) $month);
        }
    }

    private function applyStatusFilter($query, Request $request): void
    {
        $status = trim((string) $request->query('status', ''));
        if (in_array($status, ['Sudah Bayar', 'Selesai'], true)) {
            $query->where('status', $status);
        }
    }

    private function buildSummary(Request $request): array
    {
        $verifiedQuery = Donasi::query();
        $this->applyPeriodFilters($verifiedQuery, $request);
        $verifiedQuery->where('status', 'Selesai');

        $pendingQuery = Donasi::query();
        $this->applyPeriodFilters($pendingQuery, $request);
        $pendingQuery->where('status', '!=', 'Selesai');

        $totalVerified = (int) $verifiedQuery->sum('nominal');
        $countVerified = (int) $verifiedQuery->count();
        $totalPending = (int) $pendingQuery->sum('nominal');
        $countPending = (int) $pendingQuery->count();

        return [
            'total_verified' => $totalVerified,
            'count_verified' => $countVerified,
            'total_pending' => $totalPending,
            'count_pending' => $countPending,
            'total_all' => $totalVerified + $totalPending,
            'count_all' => $countVerified + $countPending,
        ];
    }

    public function index(Request $request)
    {
        $query = Donasi::orderBy('created_at', 'desc');
        $this->applyPeriodFilters($query, $request);
        $this->applyStatusFilter($query, $request);

        $perPage = (int) $request->query('per_page', 10);
        $perPage = max(1, min($perPage, 50));

        $paginator = $query->paginate($perPage);

        $availableYears = Donasi::select('created_at')
            ->get()
            ->map(fn ($item) => $item->created_at ? $item->created_at->format('Y') : null)
            ->filter()
            ->unique()
            ->sortDesc()
            ->values()
            ->all();

        return response()->json(array_merge($paginator->toArray(), [
            'summary' => $this->buildSummary($request),
            'available_years' => $availableYears,
        ]));
    }

    public function export(Request $request)
    {
        $query = Donasi::orderBy('created_at', 'desc');
        $this->applyPeriodFilters($query, $request);
        $this->applyStatusFilter($query, $request);

        $rows = $query->get();
        $summary = $this->buildSummary($request);

        $year = trim((string) $request->query('year', ''));
        $month = trim((string) $request->query('month', ''));
        $monthNames = [
            1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
        ];

        $suffix = 'semua';
        $periodLabel = 'Semua Periode';
        $hasYear = (bool) preg_match('/^\d{4}$/', $year);
        $hasMonth = (bool) preg_match('/^(0?[1-9]|1[0-2])$/', $month);
        if ($hasYear && $hasMonth) {
            $suffix = sprintf('%s-%02d', $year, (int) $month);
            $periodLabel = ($monthNames[(int) $month] ?? '') . ' ' . $year;
        } elseif ($hasYear) {
            $suffix = $year;
            $periodLabel = 'Tahun ' . $year;
        } elseif ($hasMonth) {
            $suffix = 'bulan-' . sprintf('%02d', (int) $month);
            $periodLabel = 'Bulan ' . ($monthNames[(int) $month] ?? '');
        }

        $filename = "rekap-donasi-pmi-{$suffix}.xlsx";
        $exportRows = $rows->map(fn ($don) => [
            'date' => (string) ($don->date ?? '-'),
            'nama' => (string) ($don->nama ?: 'Hamba Allah'),
            'wa' => (string) ($don->wa ?: '-'),
            'nominal' => (int) ($don->nominal ?? 0),
            'status' => (string) ($don->status ?? 'Sudah Bayar'),
            'keterangan' => (string) ($don->keterangan ?: '-'),
        ])->all();

        $printedAt = now()->timezone('Asia/Jakarta')->format('d/m/Y H:i') . ' WIB';
        $xlsxBinary = \App\Helpers\SimpleXlsxExporter::buildDonationReport(
            'LAPORAN REKAP DONASI MASUK - PMI KABUPATEN KULON PROGO',
            "Periode: {$periodLabel}   |   Dicetak pada: {$printedAt}",
            $exportRows,
            $summary
        );

        return response($xlsxBinary, 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control' => 'no-store, no-cache',
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => ['nullable', 'string', 'max:100', 'regex:/^[\p{L}\s.,\'()-]+$/u'],
            'wa' => ['nullable', 'string', 'regex:/^[0-9]{10,15}$/'],
            'nominal' => ['required', 'integer', 'min:1000', 'max:1000000000'],
            'keterangan' => 'nullable|string|max:1000',
            // Publik WAJIB upload data base64 asli, dilarang inject path storage langsung (SOP Poin 1 & 6)
            'proof' => ['nullable', 'string', new \App\Rules\Base64ImageRule(allowExistingStorage: false, maxKilobytes: 2048)],
            'date' => 'required|string|max:50',
            'status' => 'nullable|string|max:50',
        ], [
            'nama.regex' => 'Nama donatur hanya boleh berisi huruf dan tidak boleh mengandung angka.',
            'nama.max' => 'Nama donatur maksimal 100 karakter.',
            'wa.regex' => 'Nomor WhatsApp harus berupa angka (10-15 digit).',
            'nominal.required' => 'Nominal donasi wajib diisi.',
            'nominal.integer' => 'Nominal donasi harus berupa angka bulat.',
            'nominal.min' => 'Nominal donasi minimal Rp 1.000.',
            'nominal.max' => 'Nominal donasi melebihi batas maksimal.',
        ]);

        if (isset($validated['nama']) && is_string($validated['nama'])) {
            $validated['nama'] = trim(strip_tags($validated['nama']));
        }
        if (isset($validated['keterangan']) && is_string($validated['keterangan'])) {
            $validated['keterangan'] = trim(strip_tags($validated['keterangan']));
        }

        if (isset($validated['proof'])) {
            // Simpan bukti transfer ke PRIVATE STORAGE (local disk), tidak terekspos di URL publik (SOP Poin 1)
            $validated['proof'] = \App\Helpers\ImageStorageHelper::storePrivate($validated['proof'], 'donasi');
        }

        if (!isset($validated['status'])) {
            $validated['status'] = 'Sudah Bayar';
        }

        $donasi = Donasi::create($validated);
        return response()->json($donasi, 201);
    }

    public function show(Donasi $donasi)
    {
        return $donasi;
    }

    /**
     * Tampilkan file bukti transfer HANYA untuk Admin terotentikasi (SOP Poin 1).
     */
    public function showProof(Donasi $donasi)
    {
        if (empty($donasi->proof)) {
            abort(404, 'Bukti transfer tidak tersedia.');
        }

        // Cek di private storage (local disk)
        if (Storage::disk('local')->exists($donasi->proof)) {
            return Storage::disk('local')->response($donasi->proof);
        }

        // Backward compatibility jika file lama masih di public storage
        $cleanPath = str_replace('/storage/', '', $donasi->proof);
        if (Storage::disk('public')->exists($cleanPath)) {
            return Storage::disk('public')->response($cleanPath);
        }

        abort(404, 'File bukti transfer tidak ditemukan di server.');
    }

    public function update(Request $request, Donasi $donasi)
    {
        $validated = $request->validate([
            'nama' => 'sometimes|nullable|string|max:255',
            'wa' => 'sometimes|nullable|string|max:20',
            'nominal' => ['sometimes', 'required', 'integer', 'min:0', 'max:1000000000'],
            'keterangan' => 'nullable|string|max:1000',
            'proof' => ['nullable', 'string', new \App\Rules\Base64ImageRule(allowExistingStorage: true, maxKilobytes: 2048)],
            'date' => 'sometimes|required|string',
            'status' => 'sometimes|required|in:Sudah Bayar,Selesai',
        ], [
            'nominal.integer' => 'Nominal donasi harus berupa angka bulat.',
            'nominal.min' => 'Nominal donasi tidak boleh negatif.',
            'nominal.max' => 'Nominal donasi melebihi batas maksimal.',
            'status.in' => 'Status donasi tidak valid.',
        ]);

        if (isset($validated['proof'])) {
            // Jika admin mengganti bukti dengan base64 baru
            if (str_starts_with($validated['proof'], 'data:image')) {
                // Hapus file lama jika ada
                if (!empty($donasi->proof) && Storage::disk('local')->exists($donasi->proof)) {
                    Storage::disk('local')->delete($donasi->proof);
                }
                $validated['proof'] = \App\Helpers\ImageStorageHelper::storePrivate($validated['proof'], 'donasi');
            }
        }

        $donasi->update($validated);
        return response()->json($donasi);
    }

    public function destroy(Donasi $donasi)
    {
        // Hapus file bukti transfer saat record dihapus (Clean storage)
        if (!empty($donasi->proof) && Storage::disk('local')->exists($donasi->proof)) {
            Storage::disk('local')->delete($donasi->proof);
        }

        $donasi->delete();
        return response()->json(null, 204);
    }
}
