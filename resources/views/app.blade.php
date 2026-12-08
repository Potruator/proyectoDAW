<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ config('app.name') }}</title>

        <meta name="theme-color" content="#1f2937">
        <link rel="icon" type="image/svg+xml" href="/favicon.svg">
        <link rel="manifest" href="/manifest.webmanifest">
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">

        <!-- Scripts -->
        @viteReactRefresh
        @vite(['resources/js/app.jsx', 'resources/css/app.css'])
        @inertiaHead
    </head>
    <body>
        @inertia
        <dialog id="connection-dialog" aria-labelledby="connection-title" aria-describedby="connection-description"
                class="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md rounded-2xl bg-gray-800 p-6 text-white shadow-xl backdrop:bg-gray-950/85">
            <h1 id="connection-title" class="text-xl font-bold">Sin conexión al servicio</h1>
            <p id="connection-description" class="mt-2 text-gray-200">Comprueba tu conexión a Internet y vuelve a intentarlo.</p>
            <button type="button" class="mt-5 min-h-11 w-full rounded-lg bg-amber-400 px-4 font-semibold text-gray-950 disabled:opacity-60">
                Reintentar conexión
            </button>
            <p class="mt-2 text-sm text-gray-200" role="status"></p>
        </dialog>
    </body>
</html>
