# daovez.dev

Portfolio estático en Astro, con publicaciones Markdown mediante Content Collections. Node 24 y npm. El blog está vacío por decisión del propietario; las nuevas publicaciones se añaden a `src/content/notes/` y se ordenan automáticamente por fecha.

```sh
npm ci
npm run dev
npm run verify
```

`verify` ejecuta ESLint, tipos de Astro, build, pruebas del archivo del blog, SEO, enlaces internos y comprobaciones de seguridad. Las únicas variables públicas actuales son `PUBLIC_GOOGLE_SITE_VERIFICATION` y `PUBLIC_BING_SITE_VERIFICATION`, ambas opcionales. No incluir credenciales privadas en variables `PUBLIC_`.

Para las pruebas de navegador:

```sh
npx playwright install chromium
npm run preview -- --host 127.0.0.1 --port 4322
# En otra terminal:
npm run test:ui
npm run test:lighthouse
npm run test:content
```

`test:content` crea 34 artículos temporales, construye un sitio aislado en `.audit/content-site`, prueba filtros, carga progresiva, accesibilidad y código, y retira los artículos en `finally`. No publica contenido. Los informes y capturas se guardan en `.audit/`, excluido de Git.

Para añadir un artículo, el nombre del archivo es el slug:

```md
---
title: "Título del artículo"
date: 2026-12-13
description: "Descripción breve para buscadores y redes."
category: "Programación"
tags: ["JavaScript"]
---

Contenido en Markdown.
```

`cover`, `coverAlt`, `readTime`, `author` y `draft` son opcionales. Las portadas nunca aparecen en el archivo principal. Las fechas futuras y los borradores no se publican. Un nuevo artículo aparecerá al reconstruir y desplegar el sitio.

El despliegue en Vercel utiliza `npm run build` y `dist/`. `vercel.json` define redirecciones, caché y cabeceras de seguridad; Node 24 está indicado en `package.json`. Los originales de imágenes retirados de la distribución pública se conservan en `src/assets/archive/`.

La dependencia de desarrollo `@astrojs/check` fija `@astrojs/language-server` en 2.16.7 por un fallo comprobado de `convertToTsx` en la versión 2.17.4 bajo Windows/Node 24. Los overrides de `yaml` y `css-what` aplican las correcciones de seguridad de sus parsers. Revisar estos overrides al actualizar las herramientas.

Consulta [la auditoría de diciembre de 2026](AUDIT-2026-12-13.md) para resultados y límites de las comprobaciones.
