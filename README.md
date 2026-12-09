# Ofrenda Digital · Día de Muertos

Ofrenda interactiva: los visitantes escanean un **código QR**, suben desde su celular la foto de un ser querido (persona o mascota) con nombre, fechas y dedicatoria, y tras **moderación** aparece en una **pantalla de proyección** en tiempo real, con animaciones temáticas.

<p align="center"><img src="docs/portada.jpg" width="260"> &nbsp; <img src="docs/enviar.jpg" width="260"></p>

## Cómo funciona

```
Celular (QR) → enviar.html ──► Supabase Storage (foto) + PostgreSQL (datos, estado "pendiente")
                                          │
              admin.html (login) ◄────────┘  aprueba / rechaza / elimina
                                          │
                       pantalla.html ◄────┘  muestra solo "aprobadas" (polling cada 5 s)
```

Sitio **estático** (HTML + CSS + JavaScript puro, sin frameworks) en **Netlify** y backend gestionado por **Supabase**. Disponible 24/7 y sin depender de ninguna laptop, a costo cero.

## Características

- Formulario móvil con redimensionado de imagen en el navegador (JPEG ≤ 1600 px).
- Límite de envíos por dispositivo (10 por hora) para evitar abuso.
- Panel de administración: aprobar, rechazar, eliminar, *aprobar todas*, exportar CSV.
- Pantalla única de proyección con pétalos, contador, QR y rotación de datos/foto (Wake Lock + pantalla completa).
- Pantalla de carga con botón animado antes del formulario.
- Muro/galería pública de fotos aprobadas.
- Seguridad con **Row Level Security**: el público solo puede insertar y leer lo aprobado; solo el correo admin puede moderar.

## Tecnologías

JavaScript · HTML5 · CSS3 · Supabase (PostgreSQL, Auth, Storage, PostgREST) · Netlify · `qrcode-generator`

## Estructura

```
├── index.html        # Portada con botón (destino del QR)
├── enviar.html       # Formulario de envío
├── pantalla.html     # Pantalla de proyección
├── admin.html        # Moderación
├── galeria.html  qr.html  diagnostico.html
├── api.js            # Comunicación con Supabase (fetch)
├── comun.css  qrcode.js  Pantallas/   # Estilos, QR local, fondos
├── config.example.js # Copia como config.js (ignorado por git)
└── supabase_setup.sql
```

## Instalación

1. Crea un proyecto gratis en [supabase.com](https://supabase.com).
2. **SQL Editor** → pega y ejecuta `supabase_setup.sql` (antes, cambia `admin@ejemplo.com` por tu correo en la función `es_admin()`).
3. **Authentication → Users** → crea tu usuario admin con ese correo.
4. Copia `config.example.js` como `config.js` y pon tu **Project URL** y tu **publishable (anon) key** (Project Settings → API Keys).
5. Abre `diagnostico.html` para verificar la conexión.
6. Despliega: arrastra la carpeta a [app.netlify.com/drop](https://app.netlify.com/drop).
7. Genera el QR en `qr.html` y proyecta `pantalla.html`.

> ⚠️ Supabase gratis **pausa** el proyecto tras 7 días sin actividad. Entra al panel antes de un evento.

## Documentación

Guía paso a paso de montaje: [`LEEME.md`](LEEME.md)

## Autor

**Jonathan Morales Jasso** · Ingeniería en Computación, UAEMéx
[LinkedIn](https://www.linkedin.com/in/jonathan-morales-jasso-7479a7260) · moralesjassoj@gmail.com

Licencia MIT.
