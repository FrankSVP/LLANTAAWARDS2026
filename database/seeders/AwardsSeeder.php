<?php

namespace Database\Seeders;

use App\Actions\SyncAwards;
use Illuminate\Database\Seeder;

class AwardsSeeder extends Seeder
{
    /**
     * Seed categories and nominations from config/awards.php.
     */
    public function run(SyncAwards $syncAwards): void
    {
        $syncAwards->handle();
    }
}
