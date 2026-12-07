<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;

class JadwalDonorSeeder extends Seeder
{
    public function run(): void
    {
        $today = Carbon::today('Asia/Jakarta');

        $formatIndo = function (Carbon $dt): array {
            $days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            $months = [
                1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
                5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
                9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
            ];

            return [
                'date' => $dt->day . ' ' . $months[$dt->month] . ' ' . $dt->year,
                'event_date' => $dt->toDateString(),
                'day' => $days[$dt->dayOfWeek],
            ];
        };

        $d1 = $formatIndo($today->copy()->addDays(2));
        $d2 = $formatIndo($today->copy()->addDays(5));
        $d3 = $formatIndo($today->copy()->subDays(5));
        $d4 = $formatIndo($today->copy()->subDays(45));

        $schedules = [
            array_merge($d1, [
                'instansi' => 'Pemkab Kulon Progo',
                'location' => 'Alun-Alun Wates',
                'time' => '08:00 - 12:00 WIB',
                'quota' => '100 orang',
            ]),
            array_merge($d2, [
                'instansi' => null,
                'location' => 'Kantor PMI Kulon Progo',
                'time' => '08:30 - 13:00 WIB',
                'quota' => '80 orang',
            ]),
            array_merge($d3, [
                'instansi' => 'Kapanewon Sentolo',
                'location' => 'Pasar Sentolo',
                'time' => '08:00 - 12:00 WIB',
                'quota' => '75 orang',
            ]),
            array_merge($d4, [
                'instansi' => 'Kapanewon Pengasih',
                'location' => 'Aula Kapanewon Pengasih',
                'time' => '09:00 - 13:00 WIB',
                'quota' => '60 orang',
            ]),
        ];

        foreach ($schedules as $s) {
            \App\Models\JadwalDonor::create($s);
        }
    }
}
