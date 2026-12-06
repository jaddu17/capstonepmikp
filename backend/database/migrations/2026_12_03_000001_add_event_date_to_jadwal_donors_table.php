<?php

use App\Models\JadwalDonor;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('jadwal_donors', function (Blueprint $table) {
            $table->date('event_date')->nullable()->index()->after('date');
        });

        // Backfill data lama dari kolom teks `date` ke kolom SQL DATE `event_date`
        DB::table('jadwal_donors')
            ->select('id', 'date')
            ->orderBy('id')
            ->chunkById(100, function ($rows) {
                foreach ($rows as $row) {
                    $parsed = JadwalDonor::parseDateToIso($row->date);
                    if ($parsed) {
                        DB::table('jadwal_donors')
                            ->where('id', $row->id)
                            ->update(['event_date' => $parsed]);
                    }
                }
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jadwal_donors', function (Blueprint $table) {
            $table->dropIndex(['event_date']);
            $table->dropColumn('event_date');
        });
    }
};
