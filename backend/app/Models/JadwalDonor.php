<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JadwalDonor extends Model
{
    use HasFactory;

    protected $fillable = [
        'date',
        'event_date',
        'day',
        'instansi',
        'location',
        'time',
        'quota',
    ];

    protected static function booted(): void
    {
        static::saving(function (JadwalDonor $jadwal) {
            // Sinkronisasi otomatis kolom SQL DATE `event_date` dari input teks `date`
            if ($jadwal->isDirty('date') && !$jadwal->isDirty('event_date')) {
                $jadwal->event_date = self::parseDateToIso($jadwal->date);
            } elseif (empty($jadwal->event_date) && !empty($jadwal->date)) {
                $jadwal->event_date = self::parseDateToIso($jadwal->date);
            }
        });
    }

    /**
     * Parsing string tanggal Bahasa Indonesia ("26 November 2026") atau ISO ("2026-11-26")
     * menjadi format standar SQL DATE "YYYY-MM-DD".
     */
    public static function parseDateToIso(?string $dateStr): ?string
    {
        if (!$dateStr) {
            return null;
        }

        $trimmed = trim($dateStr);

        // 1. Cek format YYYY-M-D atau YYYY-MM-DD
        if (preg_match('/^(\d{4})-(\d{1,2})-(\d{1,2})$/', $trimmed, $m)) {
            $y = (int) $m[1];
            $mo = (int) $m[2];
            $d = (int) $m[3];
            if (checkdate($mo, $d, $y)) {
                return sprintf('%04d-%02d-%02d', $y, $mo, $d);
            }
        }

        // 2. Cek format Bahasa Indonesia "26 November 2026"
        $months = [
            'januari' => 1, 'jan' => 1,
            'februari' => 2, 'feb' => 2,
            'maret' => 3, 'mar' => 3,
            'april' => 4, 'apr' => 4,
            'mei' => 5,
            'juni' => 6, 'jun' => 6,
            'juli' => 7, 'jul' => 7,
            'agustus' => 8, 'agu' => 8, 'ags' => 8,
            'september' => 9, 'sep' => 9,
            'oktober' => 10, 'okt' => 10,
            'november' => 11, 'nov' => 11,
            'desember' => 12, 'des' => 12,
        ];

        $parts = preg_split('/\s+/', $trimmed);
        if (is_array($parts) && count($parts) >= 3) {
            $day = (int) $parts[0];
            $monthKey = strtolower($parts[1]);
            $year = (int) $parts[2];

            if (isset($months[$monthKey]) && checkdate($months[$monthKey], $day, $year)) {
                return sprintf('%04d-%02d-%02d', $year, $months[$monthKey], $day);
            }
        }

        // 3. Fallback Carbon parser
        try {
            return Carbon::parse($trimmed)->toDateString();
        } catch (\Throwable $e) {
            return null;
        }
    }
}
