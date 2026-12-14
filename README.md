# 🍺 Gestión Bar - Proyecto Final DAW 2025/26

Sistema integral para la gestión de bares y fidelización de clientes. Esta plataforma permite la administración de inventario, gestión de usuarios, sistema de ofertas mediante escaneo de códigos QR y una interfaz de usuario moderna y adaptativa.

---

## 🚀 Características Principales

- **Panel de Administración:** Control total de usuarios, productos y ofertas.
- **Sistema de Fidelización:** Escaneo de códigos QR para canje de promociones en tiempo real.
- **Perfil de Usuario:** Gestión de datos personales y seguridad.
- **Diseño Responsive:** Optimizado para dispositivos móviles y escritorio.
- **Seguridad:** Protección contra ataques XSS, CSRF y gestión de roles mediante Middleware.

## 🛠️ Tecnologías Utilizadas

- **Backend:** [Laravel 12](https://laravel.com/)
- **Frontend:** [React](https://reactjs.org/) con [Inertia.js](https://inertiajs.com/)
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/)
- **Base de Datos:** MySQL / MariaDB
- **Gestión de Estado:** Hooks de React y formularios de Inertia.

---

## 📦 Instalación y Configuración

Sigue estos pasos para desplegar el proyecto en tu entorno local:

### 1. Requisitos previos
- PHP >= 8.2
- Composer
- Node.js & NPM
- Servidor de base de datos (XAMPP, Laragon o Docker)

### 2. Clonar y preparar el entorno
```bash
# Instalar dependencias de PHP
composer install

# Instalar dependencias de JS
npm install

# Copiar el archivo de entorno
cp .env.example .env
```

### Probar la extracción de facturas desde el móvil

1. Ejecuta FastAPI en el equipo que ejecuta Laravel. Por defecto, Laravel se conecta a `http://127.0.0.1:8000`. Si FastAPI usa otra dirección, define `INVOICE_API_URL` en el `.env` de Laravel con la URL base.
2. Ejecuta `npm run build` y luego `php artisan serve --host=0.0.0.0 --port=8001`. Desde un móvil en la misma red, abre `http://IP_DEL_EQUIPO:8001/app/admin/invoices/extract` e inicia sesión como administrador.
3. En **Facturas**, pulsa **Hacer foto** o **Elegir imagen**. Revisa la vista previa y pulsa **Extraer datos**.

Laravel envía la imagen como `multipart/form-data`, en el campo `file`, a `POST /api/v1/invoices/extract`. El resultado se muestra en pantalla. El flujo usa la foto temporalmente durante la prueba.
