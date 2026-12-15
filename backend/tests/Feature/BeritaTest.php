<?php

namespace Tests\Feature;

use App\Models\Berita;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BeritaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        Storage::fake('local');
    }

    public function test_public_can_get_paginated_beritas(): void
    {
        // Buat 15 berita dummy
        for ($i = 1; $i <= 15; $i++) {
            Berita::create([
                'title' => "Berita {$i}",
                'date' => '24 Oktober 2026',
                'category' => 'Donor Darah',
                'excerpt' => 'Ringkasan berita',
                'content' => 'Konten lengkap berita',
                'published' => true,
            ]);
        }

        $response = $this->getJson('/api/beritas');

        // Memastikan response pagination sesuai SOP Poin 5
        $response->assertStatus(200)
            ->assertJsonStructure([
                'data',
                'current_page',
                'per_page',
                'total',
            ]);

        // Per page default adalah 10 data
        $this->assertCount(10, $response->json('data'));
        $this->assertEquals(15, $response->json('total'));
    }

    public function test_admin_can_create_berita_with_valid_data(): void
    {
        Http::fake(); // Mencegah panggilan API WA eksternal selama test

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        // Gambar base64 valid format PNG (1x1 pixel)
        $validImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

        $payload = [
            'title' => 'Kegiatan Donor Darah di Wates',
            'date' => '24 Oktober 2026',
            'category' => 'Donor Darah',
            'excerpt' => 'Kegiatan donor darah massal',
            'content' => 'Pelaksanaan donor darah berjalan lancar dan tertib.',
            'image' => $validImage,
            'published' => true,
        ];

        $response = $this->postJson('/api/beritas', $payload);

        $response->assertStatus(201)
            ->assertJsonFragment([
                'title' => 'Kegiatan Donor Darah di Wates',
            ]);

        $this->assertDatabaseHas('beritas', [
            'title' => 'Kegiatan Donor Darah di Wates',
        ]);

        $createdBerita = Berita::where('title', 'Kegiatan Donor Darah di Wates')->first();
        $this->assertStringStartsWith('/storage/berita/', $createdBerita->image);
    }

    public function test_berita_rejects_invalid_image_format(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        // Ekstensi gif tidak diperbolehkan (hanya jpg, jpeg, png)
        $invalidImage = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

        $payload = [
            'title' => 'Berita Gambar Salah',
            'image' => $invalidImage,
        ];

        $response = $this->postJson('/api/beritas', $payload);

        // Sesuai SOP Poin 1: Validasi upload file menolak format tidak valid
        $response->assertStatus(422)
            ->assertJsonValidationErrors(['image']);
    }

    public function test_admin_can_update_berita(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $berita = Berita::create([
            'title' => 'Judul Sebelum Update',
            'category' => 'Umum',
            'published' => true,
        ]);

        $response = $this->putJson("/api/beritas/{$berita->id}", [
            'title' => 'Judul Setelah Diperbarui',
            'category' => 'Pelatihan',
            'published' => true,
        ]);

        $response->assertStatus(200)
            ->assertJsonFragment([
                'title' => 'Judul Setelah Diperbarui',
            ]);

        $this->assertDatabaseHas('beritas', [
            'id' => $berita->id,
            'title' => 'Judul Setelah Diperbarui',
        ]);
    }

    public function test_admin_can_delete_berita(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $berita = Berita::create([
            'title' => 'Berita Yang Akan Dihapus',
            'published' => true,
        ]);

        $response = $this->deleteJson("/api/beritas/{$berita->id}");

        $response->assertNoContent();

        $this->assertDatabaseMissing('beritas', [
            'id' => $berita->id,
        ]);
    }

    public function test_guest_cannot_create_or_delete_berita(): void
    {
        // Tanpa token autentikasi (Guest)
        $responsePost = $this->postJson('/api/beritas', [
            'title' => 'Berita Hacker',
        ]);
        $responsePost->assertStatus(401);

        $berita = Berita::create([
            'title' => 'Berita Resmi',
            'published' => true,
        ]);

        $responseDelete = $this->deleteJson("/api/beritas/{$berita->id}");
        $responseDelete->assertStatus(401);
    }

    public function test_public_cannot_view_draft_news(): void
    {
        // Berita terbit
        Berita::create([
            'title' => 'Berita Terbit Publik',
            'published' => true,
        ]);

        // Berita draft (belum dipublikasikan)
        Berita::create([
            'title' => 'Berita Rahasia Masih Draft',
            'published' => false,
        ]);

        $response = $this->getJson('/api/beritas');

        $response->assertStatus(200);
        $this->assertEquals(1, $response->json('total'));
        $this->assertEquals('Berita Terbit Publik', $response->json('data')[0]['title']);
    }

    public function test_admin_can_update_draft_berita_with_existing_storage_image(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $berita = Berita::create([
            'title' => 'Draft Berita',
            'category' => 'Donor Darah',
            'image' => '/storage/berita/sample_test.png',
            'published' => false,
        ]);

        $response = $this->putJson("/api/beritas/{$berita->id}", [
            'title' => 'Draft Berita Diperbarui',
            'image' => '/storage/berita/sample_test.png',
            'published' => false,
        ]);

        $response->assertStatus(200)
            ->assertJsonFragment([
                'title' => 'Draft Berita Diperbarui',
                'image' => '/storage/berita/sample_test.png',
                'published' => false,
            ]);
    }

    public function test_admin_can_update_seeded_berita_with_unsplash_image_url(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $unsplashUrl = 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=800&h=500&fit=crop';
        $berita = Berita::create([
            'title' => 'PMI Kulon Progo Kumpulkan Darah',
            'category' => 'Donor Darah',
            'image' => $unsplashUrl,
            'published' => true,
        ]);

        // Mengedit berita seeder tanpa mengubah gambarnya tidak boleh ditolak
        $response = $this->putJson("/api/beritas/{$berita->id}", [
            'title' => 'PMI Kulon Progo Kumpulkan 300 Kantong Darah',
            'image' => $unsplashUrl,
        ]);

        $response->assertStatus(200)
            ->assertJsonFragment([
                'title' => 'PMI Kulon Progo Kumpulkan 300 Kantong Darah',
                'image' => $unsplashUrl,
            ]);
    }

    public function test_guest_can_view_published_berita_detail(): void
    {
        $berita = Berita::create([
            'title' => 'Berita Terbit Detail',
            'published' => true,
        ]);

        $response = $this->getJson("/api/beritas/{$berita->id}");

        $response->assertStatus(200)
            ->assertJsonFragment([
                'title' => 'Berita Terbit Detail',
                'published' => true,
            ]);
        $this->assertTrue($response->json('published'));
    }

    public function test_guest_cannot_view_draft_berita_detail(): void
    {
        $draft = Berita::create([
            'title' => 'Draft Rahasia Detail',
            'published' => false,
        ]);

        $response = $this->getJson("/api/beritas/{$draft->id}");

        $response->assertStatus(404);
    }

    public function test_admin_can_view_draft_berita_detail(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $draft = Berita::create([
            'title' => 'Draft Internal Admin',
            'published' => false,
        ]);

        $response = $this->getJson("/api/beritas/{$draft->id}");

        $response->assertStatus(200)
            ->assertJsonFragment([
                'title' => 'Draft Internal Admin',
                'published' => false,
            ]);
        $this->assertFalse($response->json('published'));
    }

    public function test_public_can_filter_beritas_by_category_and_custom_per_page(): void
    {
        for ($i = 1; $i <= 8; $i++) {
            Berita::create([
                'title' => "Berita Donor {$i}",
                'category' => 'Donor Darah',
                'published' => true,
            ]);
        }

        Berita::create([
            'title' => 'Berita Pelatihan Relawan',
            'category' => 'Pelatihan',
            'published' => true,
        ]);

        // Filter kategori Pelatihan
        $pelatihanRes = $this->getJson('/api/beritas?category=Pelatihan&per_page=6');
        $pelatihanRes->assertStatus(200);
        $this->assertEquals(1, $pelatihanRes->json('total'));
        $this->assertEquals('Berita Pelatihan Relawan', $pelatihanRes->json('data.0.title'));

        // Filter kategori Donor Darah dengan 6 berita per halaman
        $donorRes = $this->getJson('/api/beritas?category=Donor%20Darah&per_page=6&page=1');
        $donorRes->assertStatus(200);
        $this->assertCount(6, $donorRes->json('data'));
        $this->assertEquals(8, $donorRes->json('total'));
        $this->assertEquals(2, $donorRes->json('last_page'));
    }

    public function test_public_can_search_and_filter_beritas_by_year(): void
    {
        Berita::create([
            'title' => 'Aksi Donor Darah Wates',
            'date' => '10 Mei 2026',
            'category' => 'Donor Darah',
            'excerpt' => 'Ratusan pendonor hadir di Wates.',
            'published' => true,
        ]);

        Berita::create([
            'title' => 'Simulasi Tanggap Bencana Sentolo',
            'date' => '14 November 2025',
            'category' => 'Tanggap Darurat',
            'excerpt' => 'Pelatihan kesiapsiagaan relawan.',
            'published' => true,
        ]);

        // Filter tahun 2025
        $yearRes = $this->getJson('/api/beritas?year=2025&per_page=6');
        $yearRes->assertStatus(200);
        $this->assertEquals(1, $yearRes->json('total'));
        $this->assertEquals('Simulasi Tanggap Bencana Sentolo', $yearRes->json('data.0.title'));
        $this->assertEquals(['2026', '2025'], $yearRes->json('available_years'));

        // Pencarian kata kunci "Wates"
        $searchRes = $this->getJson('/api/beritas?search=Wates&per_page=6');
        $searchRes->assertStatus(200);
        $this->assertEquals(1, $searchRes->json('total'));
        $this->assertEquals('Aksi Donor Darah Wates', $searchRes->json('data.0.title'));

        // Filter kombinasi bulan Mei (5) dan tahun 2026
        $monthRes = $this->getJson('/api/beritas?month=5&year=2026');
        $monthRes->assertStatus(200);
        $this->assertEquals(1, $monthRes->json('total'));
        $this->assertEquals('Aksi Donor Darah Wates', $monthRes->json('data.0.title'));
    }

    public function test_admin_can_add_custom_category_and_public_receives_it_in_available_categories(): void
    {
        Http::fake();

        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        // Pastikan XSS di kategori kustom dibersihkan
        $createRes = $this->postJson('/api/beritas', [
            'title' => 'Kegiatan Bakti Sosial Pengasih',
            'date' => '15 Desember 2026',
            'category' => '<b>Bakti Sosial</b>',
            'excerpt' => 'Ringkasan bakti sosial.',
            'content' => 'Isi lengkap bakti sosial.',
            'published' => true,
        ]);

        $createRes->assertStatus(201)
            ->assertJsonFragment(['category' => 'Bakti Sosial']);

        // Pastikan kategori kustom + 7 kategori bawaan muncul di available_categories publik
        $listRes = $this->getJson('/api/beritas?category=Bakti%20Sosial');
        $listRes->assertStatus(200);
        $this->assertEquals(1, $listRes->json('total'));

        $availableCategories = $listRes->json('available_categories');
        $this->assertContains('Pelayanan Gawat Darurat', $availableCategories);
        $this->assertContains('Giat Relawan', $availableCategories);
        $this->assertContains('Diklat', $availableCategories);
        $this->assertContains('Bakti Sosial', $availableCategories);
    }
}
