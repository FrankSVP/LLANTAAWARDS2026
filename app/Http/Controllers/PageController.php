<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Home');
    }

    public function results(): Response
    {
        return Inertia::render('Results');
    }
}
