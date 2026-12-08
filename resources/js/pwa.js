const dialog = document.querySelector('#connection-dialog');
const retry = dialog.querySelector('button');
const status = dialog.querySelector('[role="status"]');

function showConnectionDialog() {
    if (!dialog.open) {
        status.textContent = '';
        dialog.showModal();
    }
}

dialog.addEventListener('cancel', (event) => event.preventDefault());
window.addEventListener('offline', showConnectionDialog);
document.addEventListener('inertia:exception', (event) => {
    if (event.detail.exception.code === 'ERR_NETWORK') {
        event.preventDefault();
        showConnectionDialog();
    }
});

retry.addEventListener('click', async () => {
    retry.disabled = true;
    status.textContent = 'Comprobando la conexión…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
        const response = await fetch('/up', {
            method: 'HEAD',
            cache: 'no-store',
            signal: controller.signal,
        });
        if (response.ok && !response.redirected && navigator.onLine) {
            dialog.close();
            return;
        }
        status.textContent = 'El servicio sigue sin estar disponible.';
    } catch {
        status.textContent = 'El servicio sigue sin estar disponible.';
    } finally {
        clearTimeout(timeout);
        retry.disabled = false;
    }
});

if (!navigator.onLine) {
    showConnectionDialog();
}

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
        console.warn('No se pudo registrar el service worker.', error);
    });
}
