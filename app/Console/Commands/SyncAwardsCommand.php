<?php

namespace App\Console\Commands;

use App\Actions\SyncAwards;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('awards:sync')]
#[Description('Synchronize categories and nominations from config/awards.php')]
class SyncAwardsCommand extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(SyncAwards $syncAwards): int
    {
        $result = $syncAwards->handle();

        $this->info(sprintf(
            'Sincronizadas %d categorías y %d nominaciones.',
            $result['categories'],
            $result['nominations'],
        ));

        return self::SUCCESS;
    }
}
