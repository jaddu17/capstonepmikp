<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Infografis;
use Illuminate\Http\Request;

class InfografisController extends Controller
{
    private const MONTH_REGEX = '/^(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)$/i';
    private const PHONE_REGEX = '/^[0-9+\-\s()]*$/';
    private const BERANDA_STAT_REGEX = '/^[0-9A-Za-z.,+\s]*$/';
    private const BERANDA_STAT_KEYS = [
        'kantong_darah',
        'pendonor_aktif',
        'layanan_bulan',
        'tahun_melayani',
        'tahun_pengabdian',
        'relawan_aktif',
        'masyarakat_terlayani',
    ];

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Infografis::orderBy('created_at', 'desc')->paginate(10);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'bulan' => ['required', 'string', 'max:20', 'regex:' . self::MONTH_REGEX],
            'tahun' => ['required', 'string', 'regex:/^\d{4}$/'],
            'kontak' => 'nullable|array|max:5',
            'kontak.markas' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'kontak.ambulance' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'kontak.whatsapp' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'kontak.permintaan_darah' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'stats' => 'nullable|array|max:12',
            'stats.*' => 'nullable|integer|min:0|max:1000000',
            'beranda_stats' => 'nullable|array|max:7',
            'beranda_stats.*' => ['nullable', 'string', 'max:20', 'regex:' . self::BERANDA_STAT_REGEX],
            'dokumentasi' => 'nullable|array|max:6',
            'dokumentasi.*' => ['nullable', 'string', new \App\Rules\Base64ImageRule(allowExistingStorage: false, maxKilobytes: 768)],
            'pelayanan' => 'nullable|array|max:20',
            'pelayanan.*' => 'nullable|string|max:100',
            'quote' => 'nullable|string|max:250',
        ], $this->validationMessages());

        $validated = $this->sanitizePayload($validated);

        if (isset($validated['dokumentasi']) && is_array($validated['dokumentasi'])) {
            $validated['dokumentasi'] = array_map(function ($doc) {
                return \App\Helpers\ImageStorageHelper::storeIfBase64($doc, 'infografis');
            }, $validated['dokumentasi']);
        }

        $infografis = Infografis::create($validated);

        \App\Services\FonnteService::notifyNewInfografis($infografis);

        return response()->json($infografis, 201);
    }

    public function show(Infografis $infografi)
    {
        return $infografi;
    }

    public function update(Request $request, Infografis $infografi)
    {
        $validated = $request->validate([
            'bulan' => ['sometimes', 'string', 'max:20', 'regex:' . self::MONTH_REGEX],
            'tahun' => ['sometimes', 'string', 'regex:/^\d{4}$/'],
            'kontak' => 'nullable|array|max:5',
            'kontak.markas' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'kontak.ambulance' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'kontak.whatsapp' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'kontak.permintaan_darah' => ['nullable', 'string', 'max:25', 'regex:' . self::PHONE_REGEX],
            'stats' => 'nullable|array|max:12',
            'stats.*' => 'nullable|integer|min:0|max:1000000',
            'beranda_stats' => 'nullable|array|max:7',
            'beranda_stats.*' => ['nullable', 'string', 'max:20', 'regex:' . self::BERANDA_STAT_REGEX],
            'dokumentasi' => 'nullable|array|max:6',
            'dokumentasi.*' => ['nullable', 'string', new \App\Rules\Base64ImageRule(allowExistingStorage: true, maxKilobytes: 768)],
            'pelayanan' => 'nullable|array|max:20',
            'pelayanan.*' => 'nullable|string|max:100',
            'quote' => 'nullable|string|max:250',
        ], $this->validationMessages());

        $validated = $this->sanitizePayload($validated);

        if (isset($validated['dokumentasi']) && is_array($validated['dokumentasi'])) {
            $oldDocs = is_array($infografi->dokumentasi) ? $infografi->dokumentasi : [];

            $newDocs = array_map(function ($doc) {
                return \App\Helpers\ImageStorageHelper::storeIfBase64($doc, 'infografis');
            }, $validated['dokumentasi']);

            // Hapus file lama yang diganti atau dihapus dari array dokumentasi
            foreach ($oldDocs as $oldDoc) {
                if (!empty($oldDoc) && !in_array($oldDoc, $newDocs)) {
                    \App\Helpers\ImageStorageHelper::deleteFile($oldDoc, 'public');
                }
            }

            $validated['dokumentasi'] = $newDocs;
        }

        $infografi->update($validated);

        // Catatan: Notifikasi WhatsApp hanya dikirim saat Infografis pertama kali dibuat di store(),
        // agar proses edit typo / revisi angka tidak membanjiri grup WhatsApp.

        return response()->json($infografi);
    }

    public function destroy(Infografis $infografi)
    {
        if (is_array($infografi->dokumentasi)) {
            foreach ($infografi->dokumentasi as $doc) {
                \App\Helpers\ImageStorageHelper::deleteFile($doc, 'public');
            }
        }

        $infografi->delete();
        return response()->json(null, 204);
    }

    private function validationMessages(): array
    {
        return [
            'bulan.regex' => 'Nama bulan tidak valid (harus Januari sampai Desember).',
            'tahun.regex' => 'Tahun harus berupa 4 digit angka (contoh: 2026).',
            'kontak.markas.regex' => 'Nomor telepon markas hanya boleh berisi angka, spasi, (+), (-), atau tanda kurung.',
            'kontak.ambulance.regex' => 'Nomor unit ambulance hanya boleh berisi angka, spasi, (+), (-), atau tanda kurung.',
            'kontak.whatsapp.regex' => 'Nomor WhatsApp hanya boleh berisi angka, spasi, (+), (-), atau tanda kurung.',
            'kontak.permintaan_darah.regex' => 'Nomor layanan permintaan darah hanya boleh berisi angka, spasi, (+), (-), atau tanda kurung.',
            'stats.*.integer' => 'Nilai statistik layanan harus berupa angka bulat.',
            'stats.*.min' => 'Nilai statistik layanan tidak boleh negatif.',
            'stats.*.max' => 'Nilai statistik layanan terlalu besar.',
            'beranda_stats.*.max' => 'Nilai statistik beranda maksimal 20 karakter.',
            'beranda_stats.*.regex' => 'Nilai statistik beranda hanya boleh berisi angka, huruf, titik, koma, atau tanda (+).',
            'pelayanan.max' => 'Maksimal 20 item layanan.',
            'pelayanan.*.max' => 'Setiap nama layanan maksimal 100 karakter.',
            'quote.max' => 'Kutipan maksimal 250 karakter.',
        ];
    }

    /**
     * Bersihkan tag HTML/XSS serta saring kunci array yang tidak diperlukan (SOP Poin 1).
     */
    private function sanitizePayload(array $validated): array
    {
        if (isset($validated['bulan'])) {
            $validated['bulan'] = trim(strip_tags($validated['bulan']));
        }
        if (isset($validated['tahun'])) {
            $validated['tahun'] = trim(strip_tags($validated['tahun']));
        }
        if (isset($validated['quote']) && is_string($validated['quote'])) {
            $validated['quote'] = trim(strip_tags($validated['quote']));
        }
        if (isset($validated['kontak']) && is_array($validated['kontak'])) {
            $allowedKeys = ['markas', 'ambulance', 'whatsapp', 'permintaan_darah'];
            $cleanKontak = [];
            foreach ($allowedKeys as $key) {
                if (array_key_exists($key, $validated['kontak'])) {
                    $val = $validated['kontak'][$key];
                    $cleanKontak[$key] = is_string($val) ? trim(strip_tags($val)) : '';
                }
            }
            $validated['kontak'] = $cleanKontak;
        }
        if (isset($validated['stats']) && is_array($validated['stats'])) {
            $cleanStats = [];
            foreach ($validated['stats'] as $k => $v) {
                $cleanKey = preg_replace('/[^a-zA-Z0-9_]/', '', (string) $k);
                if ($cleanKey !== '') {
                    $cleanStats[$cleanKey] = max(0, (int) $v);
                }
            }
            $validated['stats'] = $cleanStats;
        }
        if (isset($validated['beranda_stats']) && is_array($validated['beranda_stats'])) {
            $cleanBeranda = [];
            foreach (self::BERANDA_STAT_KEYS as $key) {
                if (array_key_exists($key, $validated['beranda_stats'])) {
                    $val = $validated['beranda_stats'][$key];
                    $cleanBeranda[$key] = is_string($val) ? trim(strip_tags($val)) : '';
                }
            }
            $validated['beranda_stats'] = $cleanBeranda;
        }
        if (isset($validated['pelayanan']) && is_array($validated['pelayanan'])) {
            $validated['pelayanan'] = array_values(array_map(function ($item) {
                return is_string($item) ? trim(strip_tags($item)) : '';
            }, $validated['pelayanan']));
        }

        return $validated;
    }
}
