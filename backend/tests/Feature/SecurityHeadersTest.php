<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityHeadersTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_responses_include_security_headers_and_hide_x_powered_by(): void
    {
        $response = $this->getJson('/api/stok-darahs');

        $response->assertStatus(200)
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-XSS-Protection', '1; mode=block')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeaderMissing('X-Powered-By');
    }

    public function test_cors_restricts_origins_instead_of_wildcard(): void
    {
        $allowedOrigins = config('cors.allowed_origins');

        $this->assertNotContains('*', $allowedOrigins);
        $this->assertNotContains('', $allowedOrigins);
        $this->assertNotEmpty($allowedOrigins);

        $trustedOrigin = $allowedOrigins[0];

        $allowedRes = $this->withHeaders(['Origin' => $trustedOrigin])
            ->getJson('/api/stok-darahs');

        $allowedRes->assertStatus(200)
            ->assertHeader('Access-Control-Allow-Origin', $trustedOrigin);

        $untrustedRes = $this->withHeaders(['Origin' => 'https://untrusted-origin.example'])
            ->getJson('/api/stok-darahs');

        $untrustedRes->assertStatus(200)
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }
}
