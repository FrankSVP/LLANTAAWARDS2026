<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="#020202">
        <meta
            name="description"
            content="Vota por tus favoritos en los LLANTA AWARDS 2026. Una papeleta, muchas categorías y resultados en vivo."
        >

        <title inertia>{{ config('app.name', 'LLANTA AWARDS 2026') }}</title>

        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="min-h-screen bg-[#020202] font-sans text-white antialiased">
        @inertia
    </body>
</html>
