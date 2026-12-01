import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        react({
            include: /\.(j|t)sx?$/,
        }),
        tailwindcss(),
        VitePWA({
            // Laravel sirve los recursos compilados desde /build, pero el
            // service worker debe estar en la raíz pública para controlar '/'.
            outDir: 'public',
            buildBase: '/',
            base: '/',
            scope: '/',
            injectRegister: false,
            registerType: 'autoUpdate',
            includeAssets: ['favicon.svg'],
            manifest: {
                name: 'Mi Bar',
                short_name: 'Mi Bar',
                description: 'Aplicación de Mi Bar',
                theme_color: '#1F2937',
                background_color: '#1F2937',
                display: 'standalone',
                start_url: '/',
                icons: [
                    {
                        src: '/favicon.svg',
                        sizes: 'any',
                        type: 'image/svg+xml',
                        purpose: 'any',
                    },
                ],
            },
            workbox: {
                globPatterns: ['build/**/*.{js,css}'],
            },
        }),
    ],
    resolve: {
        alias: {
            // Alias por defecto de Laravel para React
            '@': resolve(__dirname, 'resources/js'),
            // Alias específico para CSS
            '@css': resolve(__dirname, 'resources/css')
        }
    },
    server: {
        host: '0.0.0.0',
        cors: true,
        hmr: {
            host: 'localhost'
        },
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
