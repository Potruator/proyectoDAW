<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Inertia\Response;

class AdminInvoiceExtractionController extends Controller
{
    private const MAX_PHOTO_KB = 2048;

    public function create(): Response
    {
        return Inertia::render('Admin/Invoices/Extract', [
            'extractUrl' => route('invoices.extract.store', absolute: false),
            'maxPhotoBytes' => self::MAX_PHOTO_KB * 1024,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:'.self::MAX_PHOTO_KB],
        ], [
            'file.required' => 'Selecciona una foto de la factura.',
            'file.uploaded' => 'No se pudo subir la foto. Comprueba el tamaño del archivo.',
            'file.mimetypes' => 'Elige una imagen JPEG, PNG o WebP.',
            'file.max' => 'La foto supera el límite de 2 MB.',
        ]);

        $file = $validated['file'];

        try {
            $response = Http::acceptJson()
                ->connectTimeout(5)
                ->timeout(120)
                ->withoutRedirecting()
                ->attach('file', $file->getContent(), $file->getClientOriginalName(), [
                    'Content-Type' => $file->getMimeType(),
                ])
                ->post(rtrim(config('services.invoice_extraction.url'), '/').'/api/v1/invoices/extract');
        } catch (ConnectionException) {
            return response()->json(['message' => 'FastAPI no está disponible o ha tardado demasiado en responder.'], 502);
        }

        $message = match ($response->status()) {
            400, 415, 422 => 'FastAPI no ha aceptado la imagen. Prueba con otra foto.',
            413 => 'La foto supera el tamaño permitido por FastAPI.',
            default => 'FastAPI no ha podido extraer los datos de la factura.',
        };

        if (! $response->successful()) {
            return response()->json(['message' => $message], $response->clientError() ? $response->status() : 502);
        }

        $data = $response->object();

        if (! is_object($data->invoice ?? null)) {
            return response()->json(['message' => 'FastAPI ha devuelto una respuesta sin los datos de la factura.'], 502);
        }

        return response()->json($data);
    }
}
