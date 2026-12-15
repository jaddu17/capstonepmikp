<?php

namespace Tests\Feature;

use App\Models\Infografis;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class InfografisTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        Storage::fake('local');
    }

    public function test_public_can_view_infografis_with_pagination(): void
    {
        Infografis::create([
            'bulan' => 'Oktober',
            'tahun' => '2026',
            'kontak' => ['markas' => '0274-12345'],
            'stats' => ['donor_darah' => 150],
            'pelayanan' => ['Ambulans 24 Jam'],
        ]);

        $response = $this->getJson('/api/infografis');

        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'current_page', 'total']);

        $this->assertCount(1, $response->json('data'));
    }

    public function test_admin_can_create_and_delete_infografis(): void
    {
        Http::fake();

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $payload = [
            'bulan' => 'November',
            'tahun' => '2026',
            'stats' => [
                'pertolongan_pertama' => 10,
                'kecelakaan' => 5,
                'bencana_alam' => 1,
            ],
            'quote' => 'Setetes darah Anda nyawa bagi sesama',
        ];

        $responseCreate = $this->postJson('/api/infografis', $payload);
        $responseCreate->assertStatus(201);

        $createdId = $responseCreate->json('id');

        $responseDelete = $this->deleteJson("/api/infografis/{$createdId}");
        $responseDelete->assertStatus(204);

        $this->assertDatabaseMissing('infografis', [
            'id' => $createdId,
        ]);
    }

    public function test_infografis_validates_nested_fields_lengths_and_sanitizes_html(): void
    {
        Http::fake();

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);
        Sanctum::actingAs($admin);

        // Tolak bulan palsu, tahun bukan 4 digit, quote > 250, stats negatif/teks
        $invalidRes = $this->postJson('/api/infografis', [
            'bulan' => 'BulanPalsu',
            'tahun' => '202699',
            'kontak' => ['markas' => '<script>evil</script>'],
            'stats' => ['pertolongan_pertama' => -10],
            'pelayanan' => [str_repeat('X', 101)],
            'quote' => str_repeat('Q', 251),
        ]);

        $invalidRes->assertStatus(422)
            ->assertJsonValidationErrors([
                'bulan',
                'tahun',
                'kontak.markas',
                'stats.pertolongan_pertama',
                'pelayanan.0',
                'quote',
            ]);

        // Sanitasi tag HTML pada quote & pelayanan
        $validRes = $this->postJson('/api/infografis', [
            'bulan' => 'DESEMBER',
            'tahun' => '2026',
            'kontak' => ['markas' => '0274 773244'],
            'stats' => ['pertolongan_pertama' => 12],
            'pelayanan' => ['<b>EVAKUASI</b>'],
            'quote' => '<i>Kemanusiaan</i> untuk semua',
        ]);

        $validRes->assertStatus(201);
        $this->assertEquals('Kemanusiaan untuk semua', $validRes->json('quote'));
        $this->assertEquals(['EVAKUASI'], $validRes->json('pelayanan'));
    }

    public function test_infografis_saves_and_validates_beranda_stats(): void
    {
        Http::fake();

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);
        Sanctum::actingAs($admin);

        // Tolak karakter berbahaya (XSS) di beranda_stats
        $invalidRes = $this->postJson('/api/infografis', [
            'bulan' => 'DESEMBER',
            'tahun' => '2026',
            'beranda_stats' => [
                'kantong_darah' => '<script>alert(1)</script>',
            ],
        ]);
        $invalidRes->assertStatus(422)
            ->assertJsonValidationErrors(['beranda_stats.kantong_darah']);

        // Terima format angka ringkas seperti 1,500+ dan 60K+
        $validRes = $this->postJson('/api/infografis', [
            'bulan' => 'DESEMBER',
            'tahun' => '2026',
            'beranda_stats' => [
                'kantong_darah' => '1,500+',
                'pendonor_aktif' => '6,200+',
                'layanan_bulan' => '180+',
                'tahun_melayani' => '25+',
                'tahun_pengabdian' => '25+',
                'relawan_aktif' => '250+',
                'masyarakat_terlayani' => '60K+',
            ],
        ]);

        $validRes->assertStatus(201)
            ->assertJsonFragment([
                'kantong_darah' => '1,500+',
                'masyarakat_terlayani' => '60K+',
            ]);
    }
}
