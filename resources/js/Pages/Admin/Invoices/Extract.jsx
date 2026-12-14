import AppLayout from '@/Layouts/AppLayout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';

const invoiceFields = {
    supplier_name: 'Proveedor',
    supplier_tax_id: 'NIF / CIF',
    invoice_number: 'Número de factura',
    issue_date: 'Fecha de emisión',
    net_amount: 'Base imponible',
    tax_amount: 'Impuestos',
    total_amount: 'Total',
    currency: 'Moneda',
};

const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const choosePhotoClass = 'min-h-12 cursor-pointer rounded-xl border border-gray-700 px-4 py-3 text-center font-medium text-white hover:bg-gray-800 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-400 peer-disabled:cursor-wait peer-disabled:opacity-50';

async function preparePhoto(file, maxBytes) {
    if (supportedTypes.includes(file.type) && file.size <= maxBytes) {
        return file;
    }

    const url = URL.createObjectURL(file);

    try {
        const image = new Image();
        image.src = url;
        await image.decode();

        const scale = Math.min(1, 2000 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

        const context = canvas.getContext('2d');
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const jpeg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
        if (!jpeg || jpeg.size > maxBytes) {
            throw new Error('No se pudo adaptar la foto al tamaño permitido.');
        }

        return new File([jpeg], 'factura.jpg', { type: 'image/jpeg' });
    } finally {
        URL.revokeObjectURL(url);
    }
}

export default function Extract({ extractUrl, maxPhotoBytes }) {
    const [photo, setPhoto] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [preparing, setPreparing] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const busy = preparing || sending;

    useEffect(() => {
        if (!photo) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(photo);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [photo]);

    async function selectPhoto(event) {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) return;

        setPreparing(true);
        setPhoto(null);
        setResult(null);
        setError('');

        try {
            setPhoto(await preparePhoto(file, maxPhotoBytes));
        } catch {
            setError('No se pudo preparar la foto. Haz otra o selecciona una imagen JPEG, PNG o WebP.');
        } finally {
            setPreparing(false);
        }
    }

    async function extractInvoice(event) {
        event.preventDefault();
        if (!photo || busy) return;

        const body = new FormData();
        body.append('file', photo);
        setSending(true);
        setResult(null);
        setError('');

        try {
            const { data } = await axios.post(extractUrl, body, {
                headers: { Accept: 'application/json' },
            });
            setResult(data);
        } catch (requestError) {
            const response = requestError.response;
            setError(response?.data?.errors?.file?.[0] ?? response?.data?.message ?? 'No se pudo enviar la foto. Inténtalo de nuevo.');
        } finally {
            setSending(false);
        }
    }

    return (
        <AppLayout>
            <Head title='Probar extracción de facturas' />

            <div className='mx-auto max-w-2xl space-y-6 pb-6 text-white'>
                <header className='space-y-2'>
                    <h2 className='text-2xl font-bold sm:text-3xl'>Probar extracción de facturas</h2>
                    <p className='text-sm text-gray-300'>Fotografía la factura completa y comprueba que el texto se lee antes de enviarla.</p>
                </header>

                <form onSubmit={extractInvoice} className='space-y-4 rounded-2xl border border-gray-800 bg-gray-900 p-4 sm:p-6'>
                    {previewUrl && (
                        <img src={previewUrl} alt='Vista previa de la factura' className='max-h-[55dvh] w-full rounded-xl bg-gray-950 object-contain' />
                    )}

                    <div className='grid gap-3 sm:grid-cols-2'>
                        <label className='relative block'>
                            <input type='file' accept='image/*' capture='environment' disabled={busy} onChange={selectPhoto} className='peer sr-only' />
                            <span className={`block ${choosePhotoClass}`}>{photo ? 'Repetir foto' : 'Hacer foto'}</span>
                        </label>
                        <label className='relative block'>
                            <input type='file' accept='image/*' disabled={busy} onChange={selectPhoto} className='peer sr-only' />
                            <span className={`block ${choosePhotoClass}`}>Elegir imagen</span>
                        </label>
                    </div>

                    <button
                        type='submit'
                        disabled={!photo || busy}
                        className='min-h-12 w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-gray-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50'
                    >
                        Extraer datos
                    </button>

                    {busy && <p role='status' className='text-sm text-gray-300'>{preparing ? 'Preparando la foto…' : 'Enviando la foto y esperando la extracción…'}</p>}
                    {error && <p role='alert' className='rounded-lg bg-red-950 p-3 text-sm text-red-200'>{error}</p>}
                </form>

                {result && (
                    <section aria-labelledby='invoice-result' className='space-y-4 rounded-2xl border border-gray-800 bg-gray-900 p-4 sm:p-6'>
                        <h3 id='invoice-result' className='text-lg font-semibold' role='status'>Datos extraídos</h3>
                        <dl className='grid gap-4 sm:grid-cols-2'>
                            {Object.entries(invoiceFields).map(([field, label]) => (
                                <div key={field} className='min-w-0'>
                                    <dt className='text-sm text-gray-300'>{label}</dt>
                                    <dd className='wrap-break-word font-medium'>{result.invoice[field] ?? 'Sin detectar'}</dd>
                                    {result.uncertain_fields?.includes(field) && (
                                        <p className='text-sm text-amber-300'>Revisar este dato</p>
                                    )}
                                </div>
                            ))}
                        </dl>
                        {result.warnings?.length > 0 && (
                            <ul className='list-disc space-y-1 rounded-lg bg-gray-950 py-3 pr-3 pl-8 text-sm text-amber-200'>
                                {result.warnings.map((warning, index) => <li key={index}>{warning}</li>)}
                            </ul>
                        )}
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
