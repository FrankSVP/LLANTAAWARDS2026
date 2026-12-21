<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PageControllerTest extends TestCase
{
    public function test_home_renders_the_voting_page(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Home'));
    }

    public function test_results_renders_the_results_page(): void
    {
        $this->withoutVite();

        $this->get('/resultados')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Results'));
    }
}
