<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Berita;
use Illuminate\Http\Request;

class BeritaController extends Controller
{
    private const DEFAULT_CATEGORIES = [
        'Donor Darah',
        'Pelayanan Gawat Darurat',
        'Giat Relawan',
        'Diklat',
        'Pelatihan',
        'Tanggap Darurat',
        'Rekrutmen',
    ];

    public function index(Request $request)
    {
        $isAdmin = (bool) $request->user('sanctum');
        $query = Berita::orderBy('created_at', 'desc');

        // Jika bukan admin (tidak ada token sanctum), publik hanya boleh melihat berita yang dipublikasikan
        if (!$isAdmin) {
            $query->where('published', true);
        }

        // Filter opsional berdasarkan kategori berita (server-side)
        $category = trim((string) $request->query('category', ''));
        if ($category !== '' && strtolower($category) !== 'semua') {
            $query->where('category', mb_substr($category, 0, 50));
        }

        // Filter opsional berdasarkan tahun (4 digit, cocokkan pada kolom date atau created_at)
        $year = trim((string) $request->query('year', ''));
        if (preg_match('/^\d{4}$/', $year)) {
            $query->where(function ($q) use ($year) {
                $q->where('date', 'like', "%{$year}%")
                    ->orWhere(function ($sub) use ($year) {
                        $sub->where(function ($d) {
                            $d->whereNull('date')->orWhere('date', '');
                        })->whereYear('created_at', $year);
                    });
            });
        }

        // Filter opsional berdasarkan bulan (1-12, cocokkan nama bulan Indonesia pada kolom date atau created_at)
        $month = trim((string) $request->query('month', ''));
        if (preg_match('/^(0?[1-9]|1[0-2])$/', $month)) {
            $monthNum = (int) $month;
            $monthNames = [
                1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
                5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
                9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
            ];
            $monthName = $monthNames[$monthNum] ?? '';
            $query->where(function ($q) use ($monthName, $monthNum) {
                $q->where('date', 'like', "%{$monthName}%")
                    ->orWhere(function ($sub) use ($monthNum) {
                        $sub->where(function ($d) {
                            $d->whereNull('date')->orWhere('date', '');
                        })->whereMonth('created_at', $monthNum);
                    });
            });
        }

        // Pencarian opsional berdasarkan judul atau ringkasan (server-side, aman dari wildcard injection)
        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], mb_substr($search, 0, 100));
            $query->where(function ($q) use ($escaped) {
                $q->where('title', 'like', "%{$escaped}%")
                    ->orWhere('excerpt', 'like', "%{$escaped}%");
            });
        }

        // Batasi jumlah data per halaman agar query tetap ringan (SOP Poin 5)
        $perPage = (int) $request->query('per_page', 10);
        $perPage = max(1, min($perPage, 24));

        $paginator = $query->paginate($perPage);

        // Kumpulkan daftar tahun & kategori unik dalam 1 query ringan untuk filter dropdown
        $metaBaseQuery = Berita::query();
        if (!$isAdmin) {
            $metaBaseQuery->where('published', true);
        }
        $metaRows = $metaBaseQuery->select('date', 'category', 'created_at')->get();

        $availableYears = $metaRows
            ->map(function ($item) {
                if (!empty($item->date) && preg_match('/\b(20\d{2})\b/', $item->date, $m)) {
                    return $m[1];
                }
                return $item->created_at ? $item->created_at->format('Y') : null;
            })
            ->filter()
            ->unique()
            ->sortDesc()
            ->values()
            ->all();

        $availableCategories = self::DEFAULT_CATEGORIES;
        $seenCategories = array_map('strtolower', $availableCategories);
        foreach ($metaRows as $row) {
            $cat = trim((string) ($row->category ?? ''));
            if ($cat !== '' && !in_array(strtolower($cat), $seenCategories, true)) {
                $availableCategories[] = $cat;
                $seenCategories[] = strtolower($cat);
            }
        }

        return response()->json(array_merge($paginator->toArray(), [
            'available_years' => $availableYears,
            'available_categories' => $availableCategories,
        ]));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'date' => 'nullable|string',
            'category' => 'nullable|string|max:50',
            'excerpt' => 'nullable|string',
            'content' => 'nullable|string',
            'image' => ['nullable', 'string', new \App\Rules\Base64ImageRule(allowExistingStorage: false, maxKilobytes: 2048)],
            'published' => 'boolean',
        ], [
            'title.required' => 'Judul berita wajib diisi.',
            'title.string' => 'Judul berita harus berupa teks.',
            'title.max' => 'Judul berita maksimal 255 karakter.',
            'category.max' => 'Nama kategori maksimal 50 karakter.',
        ]);

        if (isset($validated['category'])) {
            $validated['category'] = trim(strip_tags($validated['category']));
        }

        if (isset($validated['image'])) {
            $validated['image'] = \App\Helpers\ImageStorageHelper::storeIfBase64($validated['image'], 'berita');
        }

        $berita = Berita::create($validated);

        if ($berita->published) {
            \App\Services\FonnteService::notifyNewBerita($berita);
        }

        return response()->json($berita, 201);
    }

    public function show(Request $request, Berita $berita)
    {
        if (!$request->user('sanctum') && !$berita->published) {
            abort(404);
        }

        return $berita;
    }

    public function update(Request $request, Berita $berita)
    {
        $imageRules = ['nullable', 'string'];
        // Jika nilai gambar diubah oleh user dan bukan gambar yang sudah tersimpan sebelumnya
        if ($request->filled('image') && $request->image !== $berita->image) {
            $imageRules[] = new \App\Rules\Base64ImageRule(allowExistingStorage: true, maxKilobytes: 2048);
        }

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'date' => 'nullable|string',
            'category' => 'nullable|string|max:50',
            'excerpt' => 'nullable|string',
            'content' => 'nullable|string',
            'image' => $imageRules,
            'published' => 'boolean',
        ], [
            'title.required' => 'Judul berita wajib diisi.',
            'title.string' => 'Judul berita harus berupa teks.',
            'title.max' => 'Judul berita maksimal 255 karakter.',
            'category.max' => 'Nama kategori maksimal 50 karakter.',
        ]);

        if (isset($validated['category'])) {
            $validated['category'] = trim(strip_tags($validated['category']));
        }

        if (isset($validated['image']) && str_starts_with($validated['image'], 'data:image')) {
            // Hapus file gambar lama jika diganti (Clean Storage)
            \App\Helpers\ImageStorageHelper::deleteFile($berita->image, 'public');
            $validated['image'] = \App\Helpers\ImageStorageHelper::storeIfBase64($validated['image'], 'berita');
        }

        $wasDraft = !$berita->published;

        $berita->update($validated);

        // Jika sebelumnya berstatus draft lalu sekarang dipublikasikan, kirimkan notifikasi
        if ($wasDraft && $berita->published) {
            \App\Services\FonnteService::notifyNewBerita($berita);
        }

        return response()->json($berita);
    }

    public function destroy(Berita $berita)
    {
        // Hapus file gambar saat berita dihapus
        \App\Helpers\ImageStorageHelper::deleteFile($berita->image, 'public');
        $berita->delete();
        return response()->json(null, 204);
    }
}
