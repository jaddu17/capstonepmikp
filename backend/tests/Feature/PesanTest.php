<?php

namespace Tests\Feature;

use App\Models\Pesan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PesanTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_submit_contact_message(): void
    {
        $payload = [
            'name' => 'Ahmad Fauzi',
            'email' => 'ahmad@gmail.com',
            'phone' => '085712345678',
            'message' => 'Apakah layanan ambulans PMI KP buka 24 jam?',
            'date' => '24 Oktober 2026',
        ];

        $response = $this->postJson('/api/pesans', $payload);

        $response->assertStatus(201)
            ->assertJsonFragment([
                'name' => 'Ahmad Fauzi',
                'email' => 'ahmad@gmail.com',
                'message' => 'Apakah layanan ambulans PMI KP buka 24 jam?',
            ]);

        $this->assertDatabaseHas('pesans', [
            'email' => 'ahmad@gmail.com',
        ]);
    }

    public function test_message_validation_requires_mandatory_fields(): void
    {
        // Name, email, message wajib diisi
        $response = $this->postJson('/api/pesans', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'message']);
    }

    public function test_pesan_rejects_invalid_email_format(): void
    {
        $response = $this->postJson('/api/pesans', [
            'name' => 'Budi',
            'email' => 'bukan-email',
            'message' => 'Halo halo',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_admin_can_read_and_reply_message(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $pesan = Pesan::create([
            'name' => 'Rina',
            'email' => 'rina@gmail.com',
            'message' => 'Kapan ada donor di Sentolo?',
            'read' => false,
            'replied' => false,
        ]);

        $response = $this->putJson("/api/pesans/{$pesan->id}", [
            'read' => true,
            'replied' => true,
            'reply_text' => 'Halo Rina, jadwal donor di Sentolo tanggal 28 Oktober 2026.',
        ]);

        $response->assertStatus(200)
            ->assertJsonFragment([
                'read' => true,
                'replied' => true,
            ]);

        $this->assertDatabaseHas('pesans', [
            'id' => $pesan->id,
            'read' => true,
            'replied' => true,
        ]);
    }

    public function test_admin_can_delete_message(): void
    {
        $admin = User::create([
            'name' => 'adminpmi',
            'email' => 'admin@pmi.org',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($admin);

        $pesan = Pesan::create([
            'name' => 'Spam',
            'email' => 'spam@test.com',
            'message' => 'Promo...',
        ]);

        $response = $this->deleteJson("/api/pesans/{$pesan->id}");

        $response->assertStatus(204);

        $this->assertDatabaseMissing('pesans', [
            'id' => $pesan->id,
        ]);
    }

    public function test_guest_cannot_manage_messages(): void
    {
        $pesan = Pesan::create([
            'name' => 'Pengguna',
            'email' => 'user@gmail.com',
            'message' => 'Halo',
        ]);

        $responseGet = $this->getJson('/api/pesans');
        $responseGet->assertStatus(401);

        $responseDelete = $this->deleteJson("/api/pesans/{$pesan->id}");
        $responseDelete->assertStatus(401);
    }

    public function test_pesan_rejects_digits_in_name_and_letters_in_phone(): void
    {
        $response = $this->postJson('/api/pesans', [
            'name' => 'Ahmad99',
            'email' => 'ahmad@gmail.com',
            'phone' => '0812xyz999',
            'message' => 'Halo PMI',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'phone']);
    }
}
