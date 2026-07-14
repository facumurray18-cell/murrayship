# Murrayship

Plataforma propia (gratis) para tus cursos en video: secciones, videos embebidos de YouTube/Vimeo, recursos (archivos y links) por sección, progreso por alumno y un panel de administración para vos. Hecha con Next.js + Supabase.

## 1. Crear el proyecto en Supabase (gratis)

1. Entrá a [supabase.com](https://supabase.com) y creá una cuenta gratis (no pide tarjeta).
2. Creá un **New project**. Elegí una contraseña de base de datos y guardala.
3. Cuando el proyecto esté listo, andá a **Project Settings → API**. Vas a necesitar dos valores:
   - **Project URL**
   - **anon public key**
4. Andá a **Authentication → Providers → Email** y, para simplificar mientras probás la plataforma, desactivá **"Confirm email"** (así los usuarios no necesitan confirmar el email para entrar). Podés reactivarlo más adelante si querés.
5. Andá a **SQL Editor → New query**, pegá todo el contenido del archivo [`supabase/schema.sql`](supabase/schema.sql) de este proyecto, y hacé click en **Run**. Esto crea las tablas, los permisos de seguridad y el bucket de Storage para los archivos adjuntos.

> Si ya habías corrido el script antes (versión sin "Recursos"), no pasa nada: podés volver a pegar el archivo completo y correrlo de nuevo — está armado para no duplicar nada, solo agrega lo que falte.

## 2. Configurar las variables de entorno

1. Copiá `.env.local.example` a un archivo nuevo llamado `.env.local`.
2. Completá `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` con los valores del paso anterior.

## 3. Probarlo en tu computadora

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000), registrate con tu email y contraseña.

## 4. Convertirte en administrador

Por seguridad, nadie es admin por defecto. Para marcarte como admin vos mismo:

1. En Supabase, andá a **Table Editor → profiles**.
2. Buscá la fila con tu email, editá la columna `is_admin` y ponela en `true`.
3. Recargá la página en tu navegador — ahora vas a ver el link **"Panel de administración"** en la barra lateral, donde podés crear secciones y agregar videos (pegando la URL de YouTube o Vimeo).

## 5. Publicarlo online gratis (Vercel)

1. Subí este proyecto a un repositorio de GitHub (puede ser privado).
2. Entrá a [vercel.com](https://vercel.com), creá una cuenta gratis con tu GitHub, y hacé **Add New → Project**, eligiendo el repo.
3. En **Environment Variables**, cargá las mismas dos variables del paso 2 (`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Hacé click en **Deploy**. En unos minutos tenés la plataforma online, gratis, con una URL tipo `mi-plataforma.vercel.app`.

## Cómo agregar contenido

Todo se hace desde el **Panel de administración** (`/admin`) una vez que sos admin:

- **Nueva sección**: crea un módulo (ej. "Módulo 1: Introducción").
- Dentro de cada sección, **Agregar video**: pegá el título, la URL del video (YouTube o Vimeo) y una descripción opcional.
- Dentro de cada sección, **Recursos**: subí un archivo (Word, Excel, PDF, etc. hasta 20 MB) o pegá un link (Miro, Google Docs, etc.) — aparece como un ítem descargable/abrible tanto en el panel como en la barra lateral de los alumnos.
- Podés reordenar los videos con las flechas ↑ ↓, o eliminar videos, secciones y recursos.

Los alumnos ven las secciones, videos y recursos en la barra lateral, marcan cada video como completado, y ven su progreso general en el dashboard.

## Qué NO incluye (a propósito, para mantenerlo simple y gratis)

- Foro/comunidad, calendario de eventos, ranking por puntos y membresías pagas — Skool los tiene, esto no. Se puede agregar después si hace falta.
- Subida de archivos de video: los videos se alojan en YouTube (podés subirlos como "no listado" para que no aparezcan en búsquedas) o Vimeo, gratis y sin límite de espacio. Los archivos que sí se suben (Word, Excel, PDF, etc.) usan el Storage gratis de Supabase, con 1 GB de espacio incluido en el plan free.
