<?php

namespace Tests\Feature;

use App\Models\JadwalDonor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class JadwalDonorTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_view_paginated_jadwal_donor(): void
    {
        for ($i = 1; $i <= 12; $i++) {
            JadwalDonor::create([
                'date' => "2026-10-{$i}",
                'day' => 'Senin',
                'location' => "Balai Desa {$i}",
                'time' => '08:00 - 12:00',
                'quota' => '50 Kantong',
            ]);
        }

        $response = $this->getJson('/api/jadwal-donors');

        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'current_page', 'total']);

        $this->assertCount(10, $response->json('data'));
        $this->assertEquals(12, $response->json('total'));
    }

    public function test_admin_can_create_jadwal_donor(): void
    {
        Http::fake();

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $payload = [
            'date' => '28 Oktober 2026',
            'day' => 'Rabu',
            'instansi' => 'Kapanewon Galur',
            'location' => 'Aula Kantor Kapanewon Galur',
            'time' => '08:30 - 11:30',
            'quota' => '60 Kantong',
        ];

        $response = $this->postJson('/api/jadwal-donors', $payload);

        $response->assertStatus(201)
            ->assertJsonFragment([
                'instansi' => 'Kapanewon Galur',
                'location' => 'Aula Kantor Kapanewon Galur',
            ]);

        $this->assertDatabaseHas('jadwal_donors', [
            'instansi' => 'Kapanewon Galur',
            'location' => 'Aula Kantor Kapanewon Galur',
            'event_date' => '2026-10-28',
        ]);
    }

    public function test_server_side_filtering_upcoming_and_history_with_pagination(): void
    {
        $today = \Carbon\Carbon::today('Asia/Jakarta');

        // 2 jadwal mendatang (termasuk hari ini)
        JadwalDonor::create([
            'date' => $today->toDateString(),
            'day' => 'Kamis',
            'location' => 'Jadwal Hari Ini',
            'time' => '08:00 - 12:00',
            'quota' => '50 orang',
        ]);
        JadwalDonor::create([
            'date' => $today->copy()->addDays(3)->toDateString(),
            'day' => 'Minggu',
            'location' => 'Jadwal Mendatang',
            'time' => '08:00 - 12:00',
            'quota' => '60 orang',
        ]);

        // 6 jadwal riwayat dalam 30 hari terakhir
        for ($i = 1; $i <= 6; $i++) {
            JadwalDonor::create([
                'date' => $today->copy()->subDays($i)->toDateString(),
                'day' => 'Senin',
                'location' => "Riwayat Baru {$i}",
                'time' => '08:00 - 12:00',
                'quota' => '40 orang',
            ]);
        }

        // 1 jadwal riwayat lama (> 30 hari)
        JadwalDonor::create([
            'date' => $today->copy()->subDays(45)->toDateString(),
            'day' => 'Selasa',
            'location' => 'Riwayat Sangat Lama',
            'time' => '08:00 - 12:00',
            'quota' => '30 orang',
        ]);

        // 1. Cek upcoming terfilter & berhalaman di server
        $upcomingRes = $this->getJson('/api/jadwal-donors?status=upcoming&per_page=10');
        $upcomingRes->assertStatus(200)
            ->assertJsonStructure(['data', 'current_page', 'total', 'counts']);
        $this->assertEquals(2, $upcomingRes->json('total'));
        $this->assertEquals(2, $upcomingRes->json('counts.upcoming'));
        $this->assertEquals(7, $upcomingRes->json('counts.history'));
        $this->assertEquals(6, $upcomingRes->json('counts.history_recent'));

        // 2. Cek history publik (30 hari terakhir, maksimal 5 per halaman)
        $publicHistoryRes = $this->getJson('/api/jadwal-donors?status=history&days=30&per_page=5');
        $publicHistoryRes->assertStatus(200);
        $this->assertCount(5, $publicHistoryRes->json('data'));
        $this->assertEquals(6, $publicHistoryRes->json('total')); // 1 data >30 hari terfilter di SQL!

        // 3. Cek bahwa ?all=true tidak membypass pagination (tetap terpaginasi)
        $noBypassRes = $this->getJson('/api/jadwal-donors?all=true&per_page=5');
        $noBypassRes->assertStatus(200)
            ->assertJsonStructure(['data', 'current_page', 'last_page', 'total']);
        $this->assertCount(5, $noBypassRes->json('data'));
    }

    public function test_jadwal_donor_validation_requires_mandatory_fields(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        // Kirim tanpa tanggal, hari, lokasi, dan waktu
        $response = $this->postJson('/api/jadwal-donors', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['date', 'day', 'location', 'time']);
    }

    public function test_admin_can_delete_jadwal_donor(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $jadwal = JadwalDonor::create([
            'date' => '30 Oktober 2026',
            'day' => 'Jumat',
            'location' => 'SMK 1 Pengasih',
            'time' => '09:00 - 12:00',
            'quota' => '40',
        ]);

        $response = $this->deleteJson("/api/jadwal-donors/{$jadwal->id}");

        $response->assertStatus(204);

        $this->assertDatabaseMissing('jadwal_donors', [
            'id' => $jadwal->id,
        ]);
    }

    public function test_jadwal_donor_rejects_excessive_length_invalid_day_and_sanitizes_html(): void
    {
        Http::fake();

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);
        Sanctum::actingAs($admin);

        // Tolak hari tidak valid & lokasi > 150 karakter
        $invalidRes = $this->postJson('/api/jadwal-donors', [
            'date' => '28 Oktober 2026',
            'day' => 'HariPalsu',
            'location' => str_repeat('A', 151),
            'time' => '08:00 - 12:00 WIB',
            'quota' => '100 orang',
        ]);

        $invalidRes->assertStatus(422)
            ->assertJsonValidationErrors(['day', 'location']);

        // Sanitasi HTML/XSS pada lokasi
        $xssRes = $this->postJson('/api/jadwal-donors', [
            'date' => '29 Oktober 2026',
            'day' => 'Kamis',
            'location' => '<script>alert(1)</script>Alun-Alun Wates',
            'time' => '08:00 - 12:00 WIB',
            'quota' => '<b>100</b> orang',
        ]);

        $xssRes->assertStatus(201);
        $this->assertEquals('alert(1)Alun-Alun Wates', $xssRes->json('location'));
        $this->assertEquals('100 orang', $xssRes->json('quota'));
    }

    public function test_jadwal_mobile_unit_allows_empty_instansi_and_omits_instansi_line_in_whatsapp(): void
    {
        config([
            'services.fonnte.token' => 'token-test',
            'services.fonnte.target' => '6281234567890',
        ]);
        Http::fake([
            'api.fonnte.com/*' => Http::response(['status' => true], 200),
        ]);

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);
        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/jadwal-donors', [
            'date' => '15 Desember 2026',
            'day' => 'Selasa',
            'instansi' => null,
            'location' => 'Kantor PMI Kulon Progo',
            'time' => '08:00 - 12:00 WIB',
            'quota' => '80 orang',
        ]);

        $response->assertStatus(201)
            ->assertJsonFragment([
                'instansi' => null,
                'location' => 'Kantor PMI Kulon Progo',
            ]);

        Http::assertSent(function ($request) {
            $body = $request->data();
            $message = $body['message'] ?? '';
            return str_contains($request->url(), 'api.fonnte.com')
                && str_contains($message, 'JADWAL KEGIATAN MOBILE UNIT TERBARU')
                && str_contains($message, 'Kantor PMI Kulon Progo')
                && !str_contains($message, 'Instansi / Mitra:');
        });
    }

    public function test_jadwal_mobile_unit_sanitizes_xss_in_instansi_and_includes_it_in_whatsapp(): void
    {
        config([
            'services.fonnte.token' => 'token-test',
            'services.fonnte.target' => '6281234567890',
        ]);
        Http::fake([
            'api.fonnte.com/*' => Http::response(['status' => true], 200),
        ]);

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);
        Sanctum::actingAs($admin);

        // Tolak instansi > 150 karakter
        $tooLongRes = $this->postJson('/api/jadwal-donors', [
            'date' => '16 Desember 2026',
            'day' => 'Rabu',
            'instansi' => str_repeat('I', 151),
            'location' => 'Alun-Alun Wates',
            'time' => '08:00 - 12:00 WIB',
            'quota' => '100 orang',
        ]);
        $tooLongRes->assertStatus(422)
            ->assertJsonValidationErrors(['instansi']);

        // Sanitasi XSS payload (<script> & <img onerror>) pada kolom instansi
        $xssRes = $this->postJson('/api/jadwal-donors', [
            'date' => '17 Desember 2026',
            'day' => 'Kamis',
            'instansi' => '<script>alert(1)</script><img src=x onerror=alert(2)>SMK N 1 Samigaluh',
            'location' => 'Aula SMK N 1 Samigaluh',
            'time' => '08:00 - 12:30 WIB',
            'quota' => '75 orang',
        ]);

        $xssRes->assertStatus(201);
        $savedInstansi = $xssRes->json('instansi');
        $this->assertStringNotContainsString('<script>', $savedInstansi);
        $this->assertStringNotContainsString('<img', $savedInstansi);
        $this->assertStringContainsString('SMK N 1 Samigaluh', $savedInstansi);

        Http::assertSent(function ($request) use ($savedInstansi) {
            $body = $request->data();
            $message = $body['message'] ?? '';
            return str_contains($request->url(), 'api.fonnte.com')
                && str_contains($message, "Instansi / Mitra:* {$savedInstansi}")
                && str_contains($message, 'Aula SMK N 1 Samigaluh');
        });
    }
}
