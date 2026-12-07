<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class Visitor extends Model
{
    use HasFactory;

    /**
     * Whitelist rute halaman publik PMI Kulon Progo yang sah untuk dicatat (SOP Poin 1: Keamanan).
     */
    public const ALLOWED_PUBLIC_PATHS = [
        '/',
        '/stok-darah',
        '/info-donor',
        '/jadwal',
        '/berita',
        '/donasi',
        '/kontak',
    ];

    public const SUMMARY_CACHE_TTL_MINUTES = 5;
    public const ANALYTICS_CACHE_TTL_MINUTES = 2;

    protected $fillable = [
        'visitor_hash',
        'visit_date',
        'path',
        'views',
    ];

    protected $casts = [
        'views' => 'integer',
    ];

    public static function summaryCacheKey(?string $today = null): string
    {
        $date = $today ?? Carbon::today('Asia/Jakarta')->toDateString();
        return "visitor_summary_{$date}";
    }

    public static function analyticsCacheKey(?string $today = null): string
    {
        $date = $today ?? Carbon::today('Asia/Jakarta')->toDateString();
        return "visitor_admin_analytics_{$date}";
    }

    /**
     * Normalisasi path halaman publik agar rapi untuk laporan halaman populer.
     */
    public static function normalizePath(?string $rawPath): string
    {
        $path = trim((string) $rawPath);
        if ($path === '' || $path === '/') {
            return '/';
        }

        $parsedPath = parse_url($path, PHP_URL_PATH);
        if (!is_string($parsedPath) || $parsedPath === '') {
            return '/';
        }

        if (!str_starts_with($parsedPath, '/')) {
            $parsedPath = '/' . $parsedPath;
        }
        $parsedPath = rtrim($parsedPath, '/') ?: '/';

        // Kelompokkan detail berita ke rute induk '/berita'
        if (str_starts_with($parsedPath, '/berita/')) {
            return '/berita';
        }

        return substr($parsedPath, 0, 120);
    }

    /**
     * Validasi apakah path termasuk dalam whitelist halaman publik resmi.
     */
    public static function isAllowedPath(string $normalizedPath): bool
    {
        return in_array($normalizedPath, self::ALLOWED_PUBLIC_PATHS, true);
    }

    /**
     * Label Bahasa Indonesia yang ramah untuk setiap rute publik.
     */
    public static function getPathLabel(string $path): string
    {
        return match ($path) {
            '/' => 'Beranda',
            '/stok-darah' => 'Stok Darah',
            '/info-donor' => 'Info Donor',
            '/jadwal' => 'Jadwal Mobile Unit',
            '/berita' => 'Berita & Artikel',
            '/donasi' => 'Donasi Kemanusiaan',
            '/kontak' => 'Kontak & Pesan',
            default => $path,
        };
    }

    /**
     * Ringkasan pengunjung untuk Footer publik dengan Fixed-TTL Caching (SOP Poin 5: Performa DB).
     * Masa berlaku cache tetap (5 menit sejak dihitung dari DB, tidak diperpanjang tiap kunjungan),
     * sehingga paling lambat 5 menit sekali angka otomatis dicocokkan ulang dengan database.
     */
    public static function getPublicSummary(): array
    {
        $today = Carbon::today('Asia/Jakarta')->toDateString();
        $cacheKey = self::summaryCacheKey($today);
        $cached = Cache::get($cacheKey);
        $nowTs = now()->getTimestamp();

        if (is_array($cached) && isset($cached['data'], $cached['expires_at']) && $cached['expires_at'] > $nowTs) {
            return $cached['data'];
        }

        $todayVisitors = self::where('visit_date', $today)
            ->distinct('visitor_hash')
            ->count('visitor_hash');

        $totalVisitors = DB::query()
            ->fromSub(
                self::select('visit_date', 'visitor_hash')->distinct(),
                'daily_unique_visitors'
            )
            ->count();

        $totalPageViews = (int) self::sum('views');

        $summary = [
            'today_visitors' => (int) $todayVisitors,
            'total_visitors' => (int) $totalVisitors,
            'total_page_views' => $totalPageViews,
        ];

        $expiresAt = now()->addMinutes(self::SUMMARY_CACHE_TTL_MINUTES);
        Cache::put($cacheKey, [
            'data' => $summary,
            'expires_at' => $expiresAt->getTimestamp(),
        ], $expiresAt);

        return $summary;
    }

    /**
     * Perbarui cache ringkasan secara inkremental di memori sambil mempertahankan
     * waktu kedaluwarsa awal (fixed TTL) agar tidak pernah memanjang tanpa batas.
     */
    public static function incrementCachedSummary(bool $isNewVisitorToday, string $today): array
    {
        $cacheKey = self::summaryCacheKey($today);
        $cached = Cache::get($cacheKey);
        $nowTs = now()->getTimestamp();

        if (is_array($cached) && isset($cached['data'], $cached['expires_at'])) {
            $remainingSeconds = (int) $cached['expires_at'] - $nowTs;
            if ($remainingSeconds > 0) {
                $data = $cached['data'];
                $data['total_page_views'] = (int) ($data['total_page_views'] ?? 0) + 1;
                if ($isNewVisitorToday) {
                    $data['today_visitors'] = (int) ($data['today_visitors'] ?? 0) + 1;
                    $data['total_visitors'] = (int) ($data['total_visitors'] ?? 0) + 1;
                }

                Cache::put($cacheKey, [
                    'data' => $data,
                    'expires_at' => $cached['expires_at'],
                ], $remainingSeconds);

                return $data;
            }
        }

        // Jika cache belum ada atau sudah kedaluwarsa, hitung ulang sekali dari DB
        return self::getPublicSummary();
    }

    /**
     * Analitik pengunjung lengkap untuk Dashboard Admin (di-cache 2 menit).
     */
    public static function getAdminAnalytics(bool $forceFresh = false): array
    {
        $todayCarbon = Carbon::today('Asia/Jakarta');
        $today = $todayCarbon->toDateString();
        $cacheKey = self::analyticsCacheKey($today);

        if ($forceFresh) {
            Cache::forget($cacheKey);
            Cache::forget(self::summaryCacheKey($today));
        }

        return Cache::remember(
            $cacheKey,
            now()->addMinutes(self::ANALYTICS_CACHE_TTL_MINUTES),
            function () use ($todayCarbon) {
                $monthStart = $todayCarbon->copy()->startOfMonth()->toDateString();
                $sevenDaysAgo = $todayCarbon->copy()->subDays(6)->toDateString();

                $summary = self::getPublicSummary();

                $monthVisitors = DB::query()
                    ->fromSub(
                        self::select('visit_date', 'visitor_hash')
                            ->where('visit_date', '>=', $monthStart)
                            ->distinct(),
                        'monthly_unique_visitors'
                    )
                    ->count();

                // Tren kunjungan 7 hari terakhir (1 query agregasi SQL)
                $rawTrend = self::select(
                        'visit_date',
                        DB::raw('COUNT(DISTINCT visitor_hash) as visitors'),
                        DB::raw('SUM(views) as page_views')
                    )
                    ->where('visit_date', '>=', $sevenDaysAgo)
                    ->groupBy('visit_date')
                    ->orderBy('visit_date', 'asc')
                    ->get()
                    ->keyBy('visit_date');

                $dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
                $monthNames = [
                    1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
                    5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Agu',
                    9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
                ];

                $dailyTrend = [];
                for ($i = 6; $i >= 0; $i--) {
                    $dt = $todayCarbon->copy()->subDays($i);
                    $key = $dt->toDateString();
                    $row = $rawTrend->get($key);

                    $dailyTrend[] = [
                        'date' => $key,
                        'label' => $dt->day . ' ' . $monthNames[$dt->month],
                        'day' => $dayNames[$dt->dayOfWeek],
                        'visitors' => $row ? (int) $row->visitors : 0,
                        'page_views' => $row ? (int) $row->page_views : 0,
                    ];
                }

                // Top 5 halaman publik paling sering dikunjungi
                $topPages = self::select(
                        'path',
                        DB::raw('SUM(views) as views'),
                        DB::raw('COUNT(DISTINCT visitor_hash) as visitors')
                    )
                    ->whereIn('path', self::ALLOWED_PUBLIC_PATHS)
                    ->groupBy('path')
                    ->orderByDesc('views')
                    ->limit(5)
                    ->get()
                    ->map(function ($row) {
                        return [
                            'path' => $row->path,
                            'label' => self::getPathLabel($row->path),
                            'views' => (int) $row->views,
                            'visitors' => (int) $row->visitors,
                        ];
                    })
                    ->values()
                    ->all();

                return [
                    'today_visitors' => $summary['today_visitors'],
                    'month_visitors' => (int) $monthVisitors,
                    'total_visitors' => $summary['total_visitors'],
                    'total_page_views' => $summary['total_page_views'],
                    'daily_trend' => $dailyTrend,
                    'top_pages' => $topPages,
                ];
            }
        );
    }
}
