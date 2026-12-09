# Ofrenda digital — versión siempre activa (sin servidor, sin laptop prendida)

Cómo funciona: las páginas son archivos estáticos (Netlify las sirve 24/7 gratis) y las fotos/datos
viven en Supabase (gratis). Tu laptop ya NO se usa para nada una vez publicado.

| Página            | Para qué                                   |
|-------------------|--------------------------------------------|
| `index.html`      | Pantalla de carga (esta es la del código QR) |
| `enviar.html`     | Formulario para subir el recuerdo          |
| `admin.html`      | Aprobar / rechazar / borrar (con tu correo y contraseña) |
| `pantalla.html`   | La pantalla única de la ofrenda (personas y mascotas juntas) |

Tiempo total: ~15 minutos. Todo es gratis y sin tarjeta.

---
## PASO 1 · Crear el "almacén" en Supabase (5 min)
1. Entra a https://supabase.com → **Start your project** → inicia sesión con Google o GitHub.
2. **New project** → ponle nombre `ofrenda`, inventa una contraseña de base de datos (guárdala), región **East US** (o la más cercana) → **Create**. Espera ~1 minuto.
3. Menú izquierdo → **SQL Editor** → **New query**.
4. Abre el archivo `supabase_setup.sql`, **cambia `TU_CORREO@gmail.com` por tu correo real** (el que usarás de administrador), copia TODO, pégalo y pulsa **Run**. Debe decir "Success".
5. Menú izquierdo → **Authentication** → **Users** → **Add user → Create new user**: escribe **ese mismo correo** y una contraseña, y **activa "Auto Confirm User"**. Esa será tu contraseña de `admin.html`.
6. (Recomendado) **Authentication → Sign In / Providers → Email** → desactiva **"Allow new users to sign up"**.

## PASO 2 · Copiar 2 datos
Supabase → **Project Settings** (engrane) → **API** (o "API Keys"):
- **Project URL** (algo como `https://abcd1234.supabase.co`)
- **anon public key** (empieza con `eyJ...`) — o la **publishable key** (`sb_publishable_...`). Cualquiera de las dos sirve.

## PASO 3 · Pegarlos en `config.js`
Abre `config.js` con el Bloc de notas y reemplaza los dos textos entre comillas. Guarda.

## PASO 4 · Publicar la página (3 min)
1. Entra a https://app.netlify.com/drop y crea tu cuenta gratis (Google/GitHub). **Si no creas cuenta, el sitio se borra en 1 hora.**
2. **Arrastra la carpeta completa `ofrenda_web`** (la que contiene index.html) a la zona de "Drop".
3. Te da un link tipo `https://nombre-raro.netlify.app`. Opcional: Site configuration → **Change site name** para un link bonito, ej. `ofrenda-ingenieria.netlify.app`.

Listo, ya está encendida siempre. Si cambias algo, arrastra la carpeta de nuevo (Deploys → "drag and drop").

## PASO 5 · Usarla
- **Código QR** → apunta a `https://TU-SITIO.netlify.app/` (genera el QR en https://www.qr-code-generator.com o en la app de tu preferencia).
- **Tú moderas** desde cualquier celular/laptop: `https://TU-SITIO.netlify.app/admin.html`
- **Pantalla de la ofrenda**: en la laptop/tablet/proyector abre `https://TU-SITIO.netlify.app/pantalla.html` → botón **Iniciar en pantalla completa**. Se actualiza sola cada 5 s: lo que apruebes aparece en la pantalla sin tocar nada.
  Tiempos (3 s datos, 17 s foto): al inicio de `pantalla.html`, `SEG_DATOS` y `SEG_FOTO`.

## Antes del evento (2 min, haz esto)
1. Sube una foto de prueba desde tu celular, apruébala en `admin.html`, mira que salga en `pantalla.html`, y bórrala.
2. Supabase gratis **pausa el proyecto tras 7 días sin actividad**. Entra a la página el día antes del evento para asegurarte; si dice "paused", en supabase.com pulsa **Restore project**.
3. Después del evento, para cumplir el aviso de privacidad: `admin.html` → borra los recuerdos (o Supabase → Table Editor / Storage).

## Si algo falla
- "No se pudo enviar" → revisa `config.js` (URL y key bien pegadas, sin espacios) y que el SQL del paso 1 dijo Success.
- No puedes entrar a admin → el correo debe ser EXACTAMENTE el que pusiste en el SQL y en Authentication → Users.
- La pantalla dice "Esperando nuevos recuerdos…" → no hay fotos **aprobadas** todavía.

## Límites del plan gratis (de sobra para un concurso)
Supabase: 1 GB de fotos (~3,000+ fotos), 500 MB de base de datos. Netlify: 100 GB de tráfico/mes.
