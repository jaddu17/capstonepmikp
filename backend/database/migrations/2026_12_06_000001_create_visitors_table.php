<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('visitors', function (Blueprint $table) {
            $table->id();
            $table->string('visitor_hash', 64)->index();
            $table->date('visit_date')->index();
            $table->string('path', 120)->default('/')->index();
            $table->unsignedInteger('views')->default(1);
            $table->timestamps();

            $table->unique(['visitor_hash', 'visit_date', 'path'], 'visitors_unique_daily_path');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visitors');
    }
};
