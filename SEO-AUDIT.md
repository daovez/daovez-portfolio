# Auditoría SEO de daovez.dev

Fecha: 9 de diciembre de 2026. Proyecto: Astro 5, generación estática, Vercel. Autor y responsable editorial: David López Velasco. Marca personal: DAOVEZ. Idioma: es-ES. Mercado objetivo facilitado: España, Andalucía y Málaga.

**Actualización local posterior:** el contenido de Sobre mí se integró en Inicio, `/about/` ahora redirige al Home y la tipografía/maquetación de Inicio se alineó con `/studio` de DAOVEZ Studio. Los resultados y mediciones siguientes son la fotografía histórica de la fecha indicada; no describen el rediseño local aún sin publicar.

## 1. Alcance, límites y estado

Se revisaron el repositorio, las siete páginas generadas, la respuesta HTTP pública y una muestra de resultados de búsqueda. Se implementaron mejoras locales de metadatos, identidad semántica, entrega de imágenes, rastreo y configuración de alojamiento. No se hicieron commits, pushes, despliegues, cambios de DNS ni cambios en otros proyectos. La configuración de Vercel está preparada, pero no está activa en producción hasta una publicación autorizada.

No se modificaron textos visibles, colores, familias tipográficas, tamaños CSS, recorte/escala de la fotografía, fondos gráficos, animaciones ni funcionalidades. La única modificación semántica visible en el DOM es que «Índice técnico» pasa de `span` a `h2`, conservando exactamente su presentación mediante herencia tipográfica. Las nuevas copias WebP son derivados de los originales, que se conservan. Se comprobó igualdad de los píxeles decodificados del retrato a resolución completa y del fondo completo.

Esta auditoría no garantiza posiciones, indexación ni resultados enriquecidos. No hay acceso autenticado a Search Console, Bing Webmaster Tools, Keyword Planner, herramientas de dificultad de palabras clave o CrUX. No se inventan volúmenes, tráfico, dificultad, puntuaciones Lighthouse ni métricas de usuarios reales.

## 2. Diagnóstico inicial

### Aspectos correctos antes de los cambios

- HTML estático con contenido disponible sin JavaScript y un H1 por página.
- Canonical HTTPS sin `www`, títulos y descripciones únicos, `lang="es-ES"`, Open Graph, Twitter Cards, favicon D* y apple-touch-icon.
- Sitemap con las tres páginas principales y las cuatro notas publicadas; borradores y notas futuras excluidos por `getNotes()`.
- robots.txt permite rastreo e indica el sitemap. No se detectó `noindex` accidental en el HTML público muestreado.
- Navegación con nombres accesibles, enlaces sociales con etiqueta, foco visible y enlace para saltar al contenido.
- Anchuras y alturas explícitas de imágenes, recorte CSS estable y preferencia de movimiento reducido respetada.

### Problemas detectados y decisiones

| Prioridad | Hallazgo | Evidencia y actuación |
| --- | --- | --- |
| Alta | Copia pública en `www` | `https://www.daovez.dev/` responde 200, aunque apunta por canonical a la versión sin `www`. Se prepara 308 condicionado al host exacto; pendiente de despliegue. |
| Alta | Exceso de bytes en Inicio | Retrato PNG de 1.874.565 bytes y logo PNG de 535.743 bytes. Se sirven WebP sin pérdida, retrato con `srcset` y `sizes`, y logo ajustado a su resolución útil. |
| Alta | Fondo pesado en Sobre mí | PNG de 1.681.072 bytes. WebP sin pérdida de 1.052.444 bytes, con los mismos píxeles y el mismo encuadre CSS. |
| Alta | Salto durante carga de fuentes | Una repetición con Google Fonts operativas registró CLS móvil 0,177 en Sobre mí. Se alojan los mismos WOFF2 y definiciones originales, con precarga de los subconjuntos latinos usados. |
| Alta | Identidad estructurada poco conectada | Antes había un único objeto de página y un autor anidado sin identidad estable. Ahora se relacionan Person, ProfilePage, WebSite, Blog, BlogPosting y BreadcrumbList mediante `@id`. |
| Media | Posicionamiento de metadatos demasiado genérico | Se usa el título y la descripción propuestos, se incorpora Python de forma natural y se diferencia la marca personal de la web corporativa. |
| Media | Previews susceptibles de indexación | `noindex, nofollow` en desarrollo y builds con `VERCEL_ENV=preview`; cabecera preparada para los hosts de despliegue `*.vercel.app` de este proyecto. |
| Media | Salto H1/H2/H3 en índice del blog | Se convierte su rótulo existente en H2, sin cambiar texto ni aspecto. |
| Media | Verificación de buscadores no preparada | Metas opcionales, solo si se suministran tokens reales de Google y Bing. No se incluyen valores ficticios. |
| Editorial | Notas muy breves | Los cuatro cuerpos contienen unas pocas frases y no justifican los 4–7 minutos anunciados. No se modifica contenido: se propone revisión editorial. |
| Editorial | Trabajos sin navegación de detalle | Son bloques de texto; los datos de proyectos no contienen URLs de demostración o repositorio para todos ellos. No se inventan destinos ni se convierten en enlaces sin autorización. |
| Accesibilidad | Azul eléctrico sobre negro | Contraste aproximado de 3,74:1 sobre negro puro, por debajo de 4,5:1 para texto pequeño. Se conserva porque cambiar colores está expresamente prohibido. |

## 3. Identidad y SEO on-page implementados

- Inicio: `David López | Software, Automatización e IA`.
- Descripción de Inicio: `Portfolio de David López Velasco. Desarrollo de software, Python, automatización de procesos e inteligencia artificial. Descubre mis proyectos y artículos.`
- Sobre mí: `Sobre mí | David López`; descripción personal con Málaga, Python, automatización e IA, según el ámbito facilitado.
- Blog: `Blog de software, Python e IA | David López`; descripción editorial específica.
- Artículos: se mantienen sus títulos y descripciones editoriales, con sufijo del autor en el título del navegador.
- Autor: David López Velasco. Marca del sitio: DAOVEZ. Idioma HTML: es-ES; locale OG: es_ES.
- Una sola canonical absoluta por página, normalizada con barra final y sin parámetros de campañas.
- OG y Twitter/X coherentes con título, descripción y canonical de cada página. Se conserva la tarjeta gráfica actual de 1200 × 630, los iconos y su diseño.

No se añaden `meta keywords`, repeticiones artificiales, páginas vacías por localidad, textos ocultos ni afirmaciones de experiencia no documentadas. La frase comercial de Inicio, la biografía y las fotografías no se reescriben.

### Datos estructurados y veracidad

`src/lib/seo.ts` centraliza un único grafo JSON-LD por página:

- `Person`: nombre completo, alias David López/DAOVEZ, URL personal, retrato y los tres perfiles suministrados en este encargo.
- `ProfilePage`: Inicio describe a la persona mediante `mainEntity`; `/about/` redirige a Inicio y no es una página de perfil separada.
- `WebSite`: DAOVEZ, publicado por esa persona, sin confundirlo con daovezstudio.com.
- `Blog`: identidad del blog; el índice referencia las cuatro entradas realmente publicadas.
- `BlogPosting`: autor, headline, descripción, fecha publicada, página principal y pertenencia al blog. No se inventa `dateModified`.
- `BreadcrumbList`: refleja Inicio → Blog e Inicio → Blog → artículo. No se agrega una sección visual de breadcrumbs.
- `CreativeWork`: únicamente los dos proyectos descritos por `src/lib/projects.ts`. No se inventan clientes, estrellas, resultados ni URLs de proyectos que no existen.

Los `sameAs` son exactamente `https://github.com/daovez`, `https://www.linkedin.com/in/daovez/` y `https://www.youtube.com/@daovez`. Su asociación se basa en la identidad declarada por el propietario en este encargo; no se atribuyen empleos o credenciales obtenidos de otros perfiles homónimos. No se usa la empresa como `sameAs` de la persona.

No se declara LocalBusiness, dirección postal, residencia, certificaciones, titulaciones adicionales o área de servicio de una empresa. El ámbito Málaga/Andalucía/España se trata como objetivo de posicionamiento, no como prueba de domicilio ni de establecimiento físico. Tampoco se utiliza la tarjeta social genérica como ilustración editorial de cada artículo en BlogPosting: faltan imágenes temáticas propias y deben valorarse editorialmente.

La validación local comprueba sintaxis JSON, IDs únicos, entidades, referencias de autor, canonical, fechas y estructura de breadcrumbs. No equivale a haber ejecutado el validador externo de Schema.org ni la prueba de resultados enriquecidos de Google. Estas pruebas externas de la versión nueva quedan pendientes de una URL accesible autorizada.

## 4. Indexación y alojamiento

Respuestas observadas el 9/12/2026, antes de publicar estos cambios:

| URL pública | Estado | Observación |
| --- | --- | --- |
| `http://daovez.dev/` | 308 | Redirige a HTTPS sin `www`. |
| `https://daovez.dev/` | 200 | Canonical correcta. Título público anterior a esta intervención. |
| `http://www.daovez.dev/` | 308 | Redirige a HTTPS con `www`. |
| `https://www.daovez.dev/` | 200 | Copia duplicada; precisa redirección al host principal. |
| `https://daovez.dev/about/` | 200 | Página pública accesible. |
| `https://daovez.dev/blog/` | 200 | Página pública accesible. |
| Los cuatro artículos de `/blog/` listados en el sitemap | 200 cada uno | Se consultó cada URL pública, no solo el índice. |
| `https://daovez.dev/robots.txt` | 200 | Texto accesible; sitemap anunciado. |
| `https://daovez.dev/sitemap.xml` | 200 | XML accesible. |
| `https://daovez.dev/__seo-audit-not-found__/` | 404 | No se observó soft-404 en esta muestra. |

El servidor observado es Vercel. HTML con `Cache-Control: public, max-age=0, must-revalidate`; HTTPS con HSTS. No se recomienda cachear el HTML como inmutable. La auditoría no altera DNS ni certificados y no prueba todos los posibles caminos de red o geografías.

La ruta `/about/` se conserva como redirección permanente a Inicio en la configuración local; el estado HTTP público de ese cambio queda pendiente de una publicación autorizada.

`vercel.json` prepara:

1. Redirección permanente 308 de `www.daovez.dev` a `https://daovez.dev`, conservando rutas y parámetros por el comportamiento documentado de Vercel. No redirige otros dominios.
2. Caché de un año e `immutable` solo para `/_astro/`, cuyos nombres contienen hash de contenido.
3. Caché de un día, revalidable, para `/images/`, que contiene nombres estables.
4. `X-Robots-Tag: noindex, nofollow` para los hosts `*.vercel.app` que lleguen a este mismo despliegue.

Se verificó el JSON y que la condición de host distingue `www.daovez.dev` de `daovez.dev`. Un servidor `astro preview` no interpreta las reglas de Vercel; no se afirma que la redirección preparada ya funcione en producción. Tras un despliegue autorizado, comprobar de nuevo 308, preservación de query strings, caché y ausencia de bucles. La prevención de indexación de previews no es un sistema de autenticación ni una garantía de confidencialidad.

En destinos externos, GitHub, YouTube e Instagram respondieron 200; daovezstudio.com y daovez.com respondieron 200 tras redirigir a sus versiones `www`. LinkedIn respondió 999 a la comprobación automatizada: no se considera prueba de enlace roto ni validación del contenido del perfil. El enlace `mailto:` se conserva; no se envió ningún correo. No se modificaron esos dominios ni perfiles.

El sitemap ya era correcto y se conserva. No se introduce `lastmod` con la fecha de cada compilación: no existe una fecha real de modificación editorial fiable. Canonical, sitemap y OG siguen utilizando únicamente https://daovez.dev. No se bloquean los assets necesarios para renderizar.

## 5. Investigación de palabras clave

Investigación exploratoria con resultados públicos de búsqueda y análisis de intención. No es una extracción de una SERP de Google localizada en Málaga, ni ofrece posiciones verificadas, volúmenes, CPC o dificultad cuantitativa. Todos esos datos son N/D. Las prioridades siguientes son editoriales y relativas al encaje del portfolio, no métricas de competencia.

En la muestra, «programador Python» y «Python Developer» muestran portales de empleo; «automatización con IA» muestra guías educativas y propuestas comerciales; las integraciones con Python muestran formación y tutoriales. Los nombres personales tienen riesgo de homónimos. Un resultado rastreado de daovez.dev todavía describía Java/React: puede ser una versión histórica del índice; la lectura HTTP directa actual es la referencia para el estado publicado, no ese extracto. No se deduce una posición ni una falta de indexación de la ausencia de resultados claros para una búsqueda de marca.

| Palabra clave solicitada | Intención y relevancia | Competencia/validación y destino recomendado |
| --- | --- | --- |
| David López Velasco | Navegacional; máxima identificación personal. | Dificultad N/D; distinguir homónimos con Person y perfiles. Inicio/Sobre mí. |
| David López Developer | Navegacional/profesional; nombre frecuente y mezcla de idiomas. | Dificultad N/D; prueba de identidad y proyectos. Inicio. |
| DAOVEZ | Navegacional de marca. | Dificultad N/D; puede confundirse con Studio. WebSite y perfiles coherentes. |
| Daovez Developer | Navegacional de marca y especialidad. | Dificultad N/D; no requiere una página duplicada ni traducción artificial. Inicio. |
| Desarrollador de software en Málaga | Profesional/local, a veces laboral o comercial. | Muestra con empresas y empleo; cuantificación N/D. Sobre mí sin convertir el portfolio en web corporativa. |
| Programador Python | Profesional/empleo y formación. | Portales de empleo observados; demanda/dificultad N/D. Proyectos Python y artículos concretos. |
| Python Developer | Profesional/empleo, principalmente en inglés. | Portales de empleo observados; dificultad N/D. No duplicar el sitio en inglés sin una estrategia real. |
| Automatización de procesos con Python | Informacional y resolución de tareas. | Formación/tutoriales en la muestra; dificultad N/D. Clúster práctico de automatización. |
| Desarrollo de software e inteligencia artificial | Informacional y evaluación profesional. | Categoría amplia; competencia cuantitativa N/D. Inicio y casos verificables. |
| Portfolio de desarrollador | Inspiración, ejemplos y evaluación de candidatos. | Intención distinta de contratar; dificultad N/D. Artículo técnico sobre este portfolio. |
| Automatización con IA | Informacional/comercial. | Guías y propuestas comerciales observadas; dificultad N/D. Explicar límites y casos propios. |
| Integración de APIs | Tutorial y solución técnica/comercial. | Formación e integraciones en la muestra; dificultad N/D. Priorizar tareas y errores concretos. |

### Oportunidades de cola larga

Priorizar consultas que pueda responder con código ejecutable y pruebas: «evitar duplicados en webhooks con Python», «reintentos con backoff y timeout en una API», «validar JSON generado por IA», «automatizar CSV con Python sin perder datos», «guardar secretos en un flujo n8n», «probar una integración REST sin llamar al proveedor» y «medir el ahorro de una automatización». Su menor amplitud semántica no demuestra menor dificultad: hay que validar impresiones y consultas una vez existan datos reales.

Málaga debe aportar contexto profesional verdadero y colaboraciones locales, no repetirse en todos los títulos. Evitar páginas casi iguales para Málaga, Andalucía y España. El portfolio documenta al profesional y su aprendizaje; Studio concentra propuestas y servicios empresariales. Los enlaces entre ambos deben ser contextuales y útiles.

## 6. Rendimiento: método y resultados reales

Mediciones locales sobre el build estático con Chromium/Playwright y Chrome DevTools Protocol. Una ejecución por página y perfil, caché de navegador desactivada, sin extensiones. Escritorio: 1440 × 900, sin limitación de CPU/red. Móvil: 390 × 844, DPR 1, latencia simulada 150 ms, descarga 200.000 bytes/s (1,6 Mbit/s), subida 93.750 bytes/s y CPU 4×. Se esperó a `document.fonts.ready` y se observó después de cargar; se probó un filtro del blog. No es un dispositivo móvil real.

**Fase inicial limitada:** el sandbox bloqueó Google Fonts (`net::ERR_NETWORK_ACCESS_DENIED`) en la primera comparación de imágenes; se renderizaron fuentes de reserva. La tabla siguiente corresponde a esa fase intermedia, antes de optimizar la carga de fuentes y afinar `sizes`. No es la medición final ni una auditoría completa de la experiencia visual real. Se conserva para hacer explícita la limitación y no presentar esos valores como datos de producción. Tampoco se midieron CDN, usuarios reales o percentil 75 de CrUX.

| Perfil / página | LCP antes | LCP después | CLS antes/después | Bytes de recursos antes → después |
| --- | --- | --- | --- | --- |
| Escritorio / Inicio | 160 ms | 84 ms | 0 / 0 | 2.419.359 → 510.745 |
| Escritorio / Sobre mí | 112 ms | 140 ms | 0 / 0 | 1.695.843 → 1.067.217 |
| Escritorio / Blog | 76 ms | 116 ms | 0 / 0 | 6.382 → 6.403 |
| Móvil / Inicio | 12.508 ms | 1.096 ms | 0 / 0 | 2.419.359 → 138.055 |
| Móvil / Sobre mí | 9.136 ms | 5.976 ms | 0 / 0 | 1.695.843 → 1.067.217 |
| Móvil / Blog | 668 ms | 660 ms | 0 / 0 | 6.382 → 6.403 |

Los bytes son la suma de `transferSize` de Resource Timing; no incluyen el documento HTML y pueden omitir tamaño de terceros por restricciones de Timing-Allow-Origin. Las pequeñas diferencias de tiempo en escritorio y Blog son ruido de una muestra única, no una regresión o mejora estadísticamente probada. El ahorro de bytes y la igualdad de píxeles sí se verifican directamente.

En esa primera fase, la reducción de recursos de Inicio fue aproximadamente 79 % en escritorio y 94 % en móvil; Sobre mí, aproximadamente 37 %. La versión final añade variantes de 480 y 800 px y ajusta `sizes` al tamaño visual, incluido el escalado CSS existente, para evitar sobrecarga en pantallas retina. Hay cinco WebP: 320, 480, 640, 800 y 1024 px. La versión completa conserva los mismos píxeles del PNG. El logo servido tiene 330 px de anchura. Las dimensiones visuales y los originales no se cambian.

### Repetición con fuentes reales y resultado final

Se repitió la prueba fuera del sandbox con Google Fonts operativas. Se detectó el salto indicado arriba. A continuación se descargaron los cuatro WOFF2 Latin/Latin-ext exactos que devolvía la URL de fuentes existente, con sus mismas familias, estilos, pesos y unicode-range. Se conservó `font-display: swap`. La procedencia, versión, tamaño y SHA-256 constan en `src/assets/fonts/SOURCES.json`, junto a las licencias OFL originales. No se sustituyeron tipografías ni se alteraron sus métricas. Solo se precarga Space Grotesk Latin en todas las rutas y Montserrat Latin en Inicio, donde se utiliza; se eliminan las conexiones a Google que ya no son necesarias.

La medición final vuelve a realizarse sobre localhost con el mismo protocolo, ahora con fuentes reales servidas por el proyecto y ninguna petición fallida:

| Perfil / página | LCP final | CLS con fuentes externas → locales | Bytes finales de recursos |
| --- | --- | --- | --- |
| Escritorio / Inicio | 68 ms | 0,00015 → 0 | 180.349 |
| Escritorio / Sobre mí | 112 ms | 0,06612 → 0 | 1.090.199 |
| Escritorio / Blog | 60 ms | 0,00122 → 0 | 29.385 |
| Móvil / Inicio | 1.304 ms | 0 → 0 | 180.349 |
| Móvil / Sobre mí | 6.004 ms | 0,17663 → 0 | 1.090.199 |
| Móvil / Blog | 708 ms | 0,00128 → 0 | 29.385 |

La referencia con fuentes externas se tomó después de la primera mejora de imágenes, antes de alojar fuentes; no se presenta como una comparación de tiempos antes/después de todo el proyecto con idénticos recursos. La tabla inicial sin fuentes y la final con fuentes tampoco son directamente equivalentes para calcular porcentajes de LCP. La precarga resuelve el CLS observado en esta muestra. No prueba percentiles de campo ni garantiza ausencia absoluta de saltos para todas las conexiones y dispositivos.

### Estado de los objetivos

| Objetivo solicitado | Resultado y límite |
| --- | --- |
| LCP ≤ 2,5 s | Cumplido en la muestra final para Inicio y Blog; **no cumplido** en Sobre mí móvil (6,004 s). No se declara cumplimiento de campo. |
| INP ≤ 200 ms | **No medido como INP real.** En la prueba final, Event Timing registró una interacción del filtro: 32 ms en escritorio y 24 ms en móvil, con entradas repetidas del mismo interactionId. No se suman ni se presentan como p75 o INP de usuarios. |
| CLS ≤ 0,1 | CLS final observado 0 en las seis cargas con fuentes reales; falta CrUX y una muestra de usuarios. |
| Lighthouse SEO 100 / Performance >95 / Accessibility >95 | **No medido.** No están instalados Lighthouse ni axe-core, y no está disponible Chrome DevTools MCP. No se añadieron dependencias para obtener una puntuación. |

La guía local web-perf exige detener su flujo cuando no existe Chrome DevTools MCP. Se respetó esa limitación y se usó medición nativa de navegador, sin llamarla Lighthouse. No se prometen puntuaciones equivalentes a partir de pruebas propias. Se conserva el problema de contraste por la restricción de colores, por lo que tampoco se asegura superar 95 de accesibilidad.

La instrucción exacta de [web-perf/SKILL.md](C:/Users/David/.agents/skills/web-perf/SKILL.md) es «If unavailable, STOP—the chrome-devtools MCP server isn't configured». Para ejecutar su flujo en otra sesión, añade Chrome DevTools MCP a la configuración del cliente siguiendo la guía. No se ha modificado la configuración externa del usuario ni instalado el servidor en esta intervención. La configuración propuesta por la guía es:

```json
{
  "chrome-devtools": {
    "type": "local",
    "command": ["npx", "-y", "chrome-devtools-mcp@latest"]
  }
}
```

Pendiente prioritario: ejecutar Lighthouse y PageSpeed Insights en móvil/escritorio y, tras publicación autorizada, revisar CrUX. Si Sobre mí sigue lento, valorar una codificación más agresiva del fondo mediante comparación visual aprobada; no se ha degradado su calidad para forzar una cifra. Se conservan las fuentes originales, ahora locales. El CSS visual existente y las partículas se conservan: no se eliminan recursos sin prueba de que sobren, ni se alteran animaciones para mejorar una puntuación.

## 7. Validaciones y archivos

Comandos de validación:

```text
npm run build
npm run check:seo
git diff --check
```

`check:seo` usa únicamente Node, sin dependencias añadidas. Verifica las siete páginas, títulos y descripciones únicos, un H1, `es-ES`, OG/Twitter coherentes, canonical, robots de producción, Person/sameAs, WebSite, ProfilePage, BlogPosting, breadcrumbs, sitemap, iconos e imagen social. No sustituye una revisión editorial ni un validador externo.

Pruebas finales adicionales ejecutadas:

- 140 combinaciones de navegador/página/anchura: Chromium y WebKit, siete rutas y 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 y 2560 px. Fuentes originales locales cargadas; sin errores JavaScript, solicitudes fallidas ni desplazamiento horizontal.
- Siete páginas con JavaScript deshabilitado: H1 y contenido legible presentes; destinos internos consultados devuelven 200; ruta inexistente devuelve 404.
- Filtros de categorías y acceso por teclado mediante «Saltar al contenido» comprobados.
- Contenido visible y enlaces de Inicio/Sobre mí comparados con la referencia; controles del blog probados. Fotografías originales, favicon y animación contrastados con Git; CSS del componente visual idéntico y CSS global idéntico salvo la URL del fondo WebP.
- Previsualizaciones inspeccionadas en escritorio y móvil; fuente y pesos originales cargados. No se publicaron pruebas editoriales ni se instalaron paquetes.
- 30 propuestas editoriales contadas; `npm run build`, `npm run check:seo` y `git diff --check` completados.

Archivos de implementación:

- `src/lib/seo.ts`: grafo de identidad centralizado.
- `src/layouts/Layout.astro`: uso del grafo, descripción, verificación opcional y robots por entorno.
- `src/styles/fonts.css`, `src/assets/fonts/` y `@fontsource-variable/inter`: Ubuntu local e Inter Variable para compartir las familias tipográficas de `/studio`.
- `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/blog.astro`: Home, redirección de `/about/` y rutas del blog.
- `src/components/PortfolioView.astro`: composición responsive, fotografía original, presentación, desplegable accesible, proyectos y footer.
- `src/styles/global.css`: tokens visuales del Home; la paleta y columna de lectura del blog se mantienen.
- `src/assets/david-monochrome-{320,480,640,800,1024}.webp`, `src/assets/daovez-studio-current.png`, `public/images/about-workspace-complete.webp`: recursos existentes y logotipo corporativo actual de Studio.
- `vercel.json`: redirección/caché/cabecera de previews, pendientes de publicación autorizada.
- `scripts/check-seo.mjs` y `package.json`: comprobación repetible de metadatos, sitemap y redirección; incluye la fuente Inter utilizada por Studio.
- `SEO-AUDIT.md`: este informe y la propuesta editorial; no publica artículos.

`public/robots.txt`, favicon, contenidos Markdown y los cuatro artículos existentes se mantienen. El sitemap excluye `/about/` porque ahora es una redirección. Los archivos de imágenes antiguas sin seguimiento que ya estaban presentes se dejaron intactos.

## 8. Estrategia editorial: 30 propuestas

**No publicadas ni programadas.** Cada entrada requiere autorización editorial y ejecución real del ejemplo antes de redactar resultados. Las URLs de esta sección son propuestas, no rutas existentes. Los enlaces a otras propuestas solo se añadirán cuando dichas páginas existan.

Destinos existentes útiles:

- **A:** `/blog/automatizacion-python/`.
- **B:** `/blog/arquitectura-automatizacion-ia/`.
- **C:** `/blog/agentes-ia/`.
- **D:** `/blog/web-alto-rendimiento/`.
- **E:** `/` (Inicio incluye ahora la presentación personal).
- **F:** `/blog/`.

No se rellenarán las propuestas con supuestas experiencias. Cada artículo debe explicar entorno/versiones, datos de prueba, código o repositorio reproducible, límites, errores y fecha real de revisión. Priorizar ampliar de forma útil A–D antes de crear guías genéricas que compitan con ellas.

### 01. Automatizar la limpieza de CSV con Python sin perder datos

- Principal: automatizar CSV con Python. Secundarias: validar CSV, duplicados, codificación UTF-8.
- Intención: resolver una tarea concreta. URL: `/blog/limpiar-csv-python-validacion/`.
- Meta: Limpia archivos CSV con Python, valida sus columnas y detecta duplicados. Ejemplo reproducible con copia de seguridad y pruebas para evitar pérdida de datos.
- Encabezados: H1 igual al título; H2 contrato de entrada y copias; H2 limpieza y validación; H2 pruebas con filas inválidas; H3 informe de cambios.
- Enlaces: A, F; propuesta 12 cuando exista. Evidencia: fixtures CSV y salida comparada.

### 02. Renombrar archivos por lotes con Python y modo simulación

- Principal: renombrar archivos Python. Secundarias: pathlib, dry run, colisiones de nombres.
- Intención: tutorial práctico. URL: `/blog/renombrar-archivos-python-modo-simulacion/`.
- Meta: Crea un renombrador de archivos con Python y pathlib. Comprueba colisiones, revisa un modo simulación y guarda un registro para poder deshacer cambios.
- Encabezados: H1 título; H2 reglas de nombres; H2 simulación y colisiones; H2 registro y reversión.
- Enlaces: A; propuestas 01 y 12. Evidencia: carpeta temporal y pruebas de nombres repetidos.

### 03. Programar scripts Python: cron y Programador de tareas

- Principal: programar scripts Python. Secundarias: cron, Windows, entorno virtual.
- Intención: configuración y comparación. URL: `/blog/programar-scripts-python-cron-windows/`.
- Meta: Programa un script Python en Linux y Windows. Configura rutas, entorno virtual, logs y recuperación de errores para evitar ejecuciones silenciosas.
- Encabezados: H1 título; H2 preparación del script; H2 cron en Linux; H2 Programador de tareas; H2 comprobación de fallos.
- Enlaces: A; propuestas 04 y 05. Evidencia: horarios de prueba y logs anonimizados.

### 04. Logging en automatizaciones Python: errores que sí se pueden investigar

- Principal: logging en Python. Secundarias: automatización, rotación de logs, correlation ID.
- Intención: implementación. URL: `/blog/logging-automatizaciones-python/`.
- Meta: Diseña logs útiles para tus automatizaciones Python. Incluye contexto, rotación y ejemplos de errores sin registrar credenciales ni datos personales.
- Encabezados: H1 título; H2 eventos y niveles; H2 contexto y rotación; H2 diagnóstico de una ejecución; H3 datos que nunca deben registrarse.
- Enlaces: A, B; propuestas 05 y 21. Evidencia: ejemplo de fallo recuperado con trazas.

### 05. Reintentos con backoff y timeouts al consumir una API en Python

- Principal: reintentos API Python. Secundarias: backoff exponencial, timeout, Retry-After.
- Intención: resolver fallos de integración. URL: `/blog/reintentos-backoff-timeouts-api-python/`.
- Meta: Implementa timeouts y reintentos con backoff en una integración Python. Distingue errores recuperables y evita repetir operaciones que no son idempotentes.
- Encabezados: H1 título; H2 clasificar errores; H2 timeout y backoff; H2 Retry-After; H2 probar límites e idempotencia.
- Enlaces: B; propuestas 06, 08 y 12. Evidencia: servidor simulado con respuestas controladas.

### 06. Evitar duplicados en webhooks con claves de idempotencia

- Principal: idempotencia en webhooks. Secundarias: Python, eventos duplicados, SQLite.
- Intención: solución técnica. URL: `/blog/webhooks-idempotencia-python/`.
- Meta: Evita procesar dos veces un webhook con Python y SQLite. Diseña claves de idempotencia y prueba reenvíos, fallos y eventos que llegan fuera de orden.
- Encabezados: H1 título; H2 contrato de evento; H2 persistir claves; H2 procesar y confirmar; H2 pruebas de duplicados y concurrencia.
- Enlaces: B; propuestas 05, 09 y 23. Evidencia: pruebas de eventos repetidos.

### 07. Consumir una API paginada con Python sin saltarse registros

- Principal: paginación API Python. Secundarias: cursor, offset, límites de petición.
- Intención: tutorial. URL: `/blog/paginacion-api-python-cursor-offset/`.
- Meta: Recorre una API paginada con Python. Compara cursor y offset, controla límites y detecta registros repetidos o ausentes mediante pruebas reproducibles.
- Encabezados: H1 título; H2 cursor frente a offset; H2 extracción incremental; H2 límites y checkpoints; H2 comprobar integridad.
- Enlaces: propuestas 05, 08 y 10; A. Evidencia: API de prueba con datos mutables.

### 08. Gestionar un error 429 sin saturar una API

- Principal: error 429 API Python. Secundarias: rate limit, Retry-After, cuota.
- Intención: diagnóstico y reparación. URL: `/blog/error-429-rate-limit-python/`.
- Meta: Gestiona respuestas 429 en Python sin saturar al proveedor. Respeta Retry-After, limita concurrencia y prueba qué ocurre cuando se agota una cuota.
- Encabezados: H1 título; H2 interpretar 429; H2 espera y presupuesto; H2 control de concurrencia; H2 simulación de cuotas.
- Enlaces: propuestas 05 y 07; B. Evidencia: límite reproducible sin llamar a servicios de pago.

### 09. Autenticar y verificar webhooks con HMAC

- Principal: verificar webhook HMAC Python. Secundarias: firma, timestamp, replay attack.
- Intención: implementación defensiva. URL: `/blog/verificar-webhooks-hmac-python/`.
- Meta: Verifica firmas HMAC de webhooks en Python. Comprueba el cuerpo original, limita reenvíos y prueba peticiones alteradas sin exponer claves secretas.
- Encabezados: H1 título; H2 modelo de amenazas; H2 firma del cuerpo original; H2 timestamp y reenvío; H2 casos de prueba.
- Enlaces: propuestas 06 y 21; B. Evidencia: firmas válidas e inválidas y comparación segura.

### 10. Un ETL pequeño con Python y SQLite, de principio a fin

- Principal: ETL Python SQLite. Secundarias: extracción, transformación, carga incremental.
- Intención: proyecto guiado. URL: `/blog/etl-python-sqlite-incremental/`.
- Meta: Construye un ETL con Python y SQLite usando datos de prueba. Separa extracción, validación y carga, y comprueba que las reejecuciones no duplican filas.
- Encabezados: H1 título; H2 esquema y datos; H2 extraer y validar; H2 cargar de forma incremental; H2 pruebas de recuperación.
- Enlaces: A; propuestas 01, 06 y 07. Evidencia: repositorio y base de datos reproducible.

### 11. Validar datos externos con Pydantic antes de automatizar

- Principal: validar datos Pydantic. Secundarias: Python, esquemas, errores de API.
- Intención: implementación. URL: `/blog/validar-datos-pydantic-automatizacion/`.
- Meta: Valida entradas externas con Pydantic antes de ejecutar una automatización. Distingue errores de formato, reglas de negocio y datos que requieren revisión.
- Encabezados: H1 título; H2 esquema de entrada; H2 validación y errores; H2 reglas de negocio; H2 fixtures de entradas inválidas.
- Enlaces: propuestas 01, 10 y 16; A. Evidencia: datos válidos e inválidos y versiones fijadas.

### 12. Probar integraciones HTTP sin llamar a la API real

- Principal: probar API Python con mocks. Secundarias: pytest, contratos HTTP, fallos de red.
- Intención: testing práctico. URL: `/blog/probar-integraciones-http-python-mocks/`.
- Meta: Prueba una integración HTTP en Python sin consumir una API real. Simula errores, timeouts y cambios de contrato con fixtures y pruebas repetibles.
- Encabezados: H1 título; H2 límites de la prueba; H2 dobles HTTP; H2 errores y contratos; H2 qué validar en staging.
- Enlaces: propuestas 05, 07 y 11; B. Evidencia: suite ejecutable sin credenciales.

### 13. Automatizar correos con Python sin enviar duplicados

- Principal: automatizar correos Python. Secundarias: SMTP, idempotencia, pruebas de envío.
- Intención: proyecto práctico. URL: `/blog/automatizar-correos-python-sin-duplicados/`.
- Meta: Diseña un envío de correos con Python con registro de estado y prevención de duplicados. Prueba primero en un servidor local sin enviar mensajes reales.
- Encabezados: H1 título; H2 contrato de envío; H2 estados e idempotencia; H2 pruebas SMTP locales; H2 recuperación y límites.
- Enlaces: A; propuestas 04 y 06. Evidencia: relacionar con el proyecto existente solo tras comprobar su implementación.

### 14. Python o n8n: cómo elegir para una automatización concreta

- Principal: Python o n8n. Secundarias: automatización de procesos, mantenimiento, límites.
- Intención: comparación para decidir. URL: `/blog/python-o-n8n-elegir-automatizacion/`.
- Meta: Compara Python y n8n con un mismo caso de prueba. Evalúa mantenimiento, errores, control de versiones y límites sin atribuir ventajas universales a una herramienta.
- Encabezados: H1 título; H2 requisitos del caso; H2 dos implementaciones; H2 fallos y mantenimiento; H2 criterios de elección.
- Enlaces: A, B; propuestas 15 y 20. Evidencia: ejecutar el mismo flujo en ambas herramientas.

### 15. Un webhook de n8n con validación y respuesta controlada

- Principal: webhook n8n validación. Secundarias: automatización, JSON, gestión de errores.
- Intención: tutorial. URL: `/blog/webhook-n8n-validacion-errores/`.
- Meta: Prepara un webhook de n8n con validación de entradas y respuestas controladas. Prueba datos incompletos, errores y reenvíos antes de conectar sistemas reales.
- Encabezados: H1 título; H2 contrato y acceso; H2 validación; H2 respuesta y errores; H2 exportación y pruebas.
- Enlaces: B; propuestas 06, 09 y 14. Evidencia: workflow sin credenciales y payloads de ejemplo.

### 16. Validar el JSON de un modelo de IA antes de usarlo

- Principal: validar JSON generado por IA. Secundarias: esquema, Python, salida estructurada.
- Intención: implementación segura. URL: `/blog/validar-json-ia-python/`.
- Meta: Valida el JSON generado por un modelo de IA antes de integrarlo en un proceso. Aplica esquemas, rechaza salidas inválidas y documenta límites de recuperación.
- Encabezados: H1 título; H2 contrato de salida; H2 esquema y validación; H2 reintento o revisión humana; H2 conjunto de casos adversos.
- Enlaces: C; propuestas 11 y 17. Evidencia: salidas guardadas y anonimización del proveedor.

### 17. Clasificar mensajes con IA y mantener revisión humana

- Principal: clasificar mensajes con IA. Secundarias: automatización, evaluación, supervisión humana.
- Intención: proyecto y evaluación. URL: `/blog/clasificar-mensajes-ia-revision-humana/`.
- Meta: Diseña un clasificador de mensajes con IA y revisión humana. Define categorías, mide errores sobre datos de prueba y evita automatizar decisiones sin control.
- Encabezados: H1 título; H2 categorías y conjunto de evaluación; H2 clasificador; H2 errores y revisión; H2 límites del experimento.
- Enlaces: C; propuestas 16, 18 y 20. Evidencia: datos sintéticos etiquetados; sin porcentajes inventados.

### 18. Evaluar un agente de IA con casos reproducibles

- Principal: evaluar agentes de IA. Secundarias: herramientas, casos de prueba, trazabilidad.
- Intención: método práctico. URL: `/blog/evaluar-agente-ia-casos-prueba/`.
- Meta: Evalúa un agente de IA con casos reproducibles, resultados esperados y trazas. Comprueba límites de herramientas y separa una demostración de una evaluación útil.
- Encabezados: H1 título; H2 objetivos y criterios; H2 dataset de evaluación; H2 ejecución y trazas; H2 análisis de fallos.
- Enlaces: C, B; propuestas 17 y 19. Evidencia: resultados completos, no solo ejemplos exitosos.

### 19. Controlar costes, tiempo y número de pasos de un agente

- Principal: limitar costes agente IA. Secundarias: presupuesto de tokens, timeout, bucles.
- Intención: prevención de problemas. URL: `/blog/limites-coste-tiempo-agente-ia/`.
- Meta: Limita tiempo, pasos y presupuesto de un agente de IA. Diseña condiciones de parada y registra consumos reales sin prometer costes fijos para todos los casos.
- Encabezados: H1 título; H2 presupuestos y límites; H2 interrupción y recuperación; H2 prueba de bucles; H2 costes medidos y contexto.
- Enlaces: C; propuestas 05, 18 y 20. Evidencia: precios del proveedor fechados cuando se publique.

### 20. Automatización por reglas o IA: cuándo conviene cada enfoque

- Principal: automatización por reglas o IA. Secundarias: determinismo, coste, evaluación.
- Intención: comparación razonada. URL: `/blog/automatizacion-reglas-o-ia/`.
- Meta: Decide cuándo usar reglas y cuándo incorporar IA a un proceso. Compara precisión, coste, explicabilidad y mantenimiento con un ejemplo y límites explícitos.
- Encabezados: H1 título; H2 tareas deterministas; H2 tareas ambiguas; H2 comparación del caso; H2 decisión y supervisión.
- Enlaces: B, C; propuestas 14 y 17. Evidencia: mismas entradas y criterios para ambos enfoques.

### 21. Guardar secretos en proyectos Python sin subirlos a Git

- Principal: secretos Python Git. Secundarias: variables de entorno, credenciales, logs.
- Intención: prevención defensiva. URL: `/blog/secretos-python-git-variables-entorno/`.
- Meta: Gestiona secretos en un proyecto Python sin incluirlos en Git ni en logs. Revisa variables de entorno, archivos de ejemplo y pasos de respuesta ante una filtración.
- Encabezados: H1 título; H2 qué es un secreto; H2 configuración local; H2 controles antes del commit; H2 rotación ante exposición.
- Enlaces: propuestas 04, 09 y 15; B. Evidencia: claves ficticias y repositorio de demostración.

### 22. Revisar dependencias Python antes de desplegar un script

- Principal: revisar dependencias Python. Secundarias: versiones fijadas, vulnerabilidades, actualizaciones.
- Intención: checklist técnico. URL: `/blog/revisar-dependencias-python/`.
- Meta: Revisa dependencias y versiones de un script Python antes de desplegarlo. Comprueba avisos de seguridad y actualizaciones sin confundir un escaneo con una garantía.
- Encabezados: H1 título; H2 inventario; H2 avisos y contexto; H2 actualización y pruebas; H2 límites de las herramientas.
- Enlaces: propuestas 12 y 21; A. Evidencia: herramientas y base de avisos fechadas.

### 23. Asegurar la entrada de una API de automatización

- Principal: seguridad API automatización. Secundarias: validación, autorización, límites de uso.
- Intención: diseño defensivo. URL: `/blog/seguridad-api-automatizacion/`.
- Meta: Revisa validación, autorización y límites de una API de automatización. Usa un laboratorio local para probar entradas inválidas y separar controles y responsabilidades.
- Encabezados: H1 título; H2 amenazas y acceso; H2 validar y autorizar; H2 límites e idempotencia; H2 pruebas en entorno propio.
- Enlaces: B; propuestas 06, 09 y 11. Evidencia: solo sistemas propios y datos de prueba.

### 24. Qué guardar en una cola de tareas y qué dejar en la petición

- Principal: cola de tareas automatización. Secundarias: trabajo asíncrono, reintentos, idempotencia.
- Intención: arquitectura aplicada. URL: `/blog/cola-tareas-automatizacion/`.
- Meta: Decide qué trabajo mover a una cola en una automatización. Analiza latencia, reintentos, duplicados y estado con un flujo pequeño y pruebas de fallo.
- Encabezados: H1 título; H2 límites de la petición; H2 diseño del mensaje; H2 consumo y reintentos; H2 observar fallos.
- Enlaces: B; propuestas 05, 06 y 10. Evidencia: no atribuir garantías de entrega sin probar el proveedor.

### 25. Medir el ahorro de una automatización sin inventar el retorno

- Principal: medir ahorro automatización. Secundarias: tiempo de proceso, mantenimiento, coste.
- Intención: evaluación práctica. URL: `/blog/medir-ahorro-automatizacion/`.
- Meta: Mide el ahorro de una automatización con una línea base, ejecuciones comparables y costes de mantenimiento. Explica las hipótesis y evita porcentajes sin evidencia.
- Encabezados: H1 título; H2 línea base; H2 medir ejecuciones; H2 errores y mantenimiento; H2 interpretar resultados.
- Enlaces: A, B; propuestas 13 y 20. Evidencia: registro real o ejemplo etiquetado como sintético.

### 26. Cómo está construido este portfolio con Astro

- Principal: portfolio desarrollador Astro. Secundarias: HTML estático, componentes, rendimiento.
- Intención: explicación de proyecto real. URL: `/blog/portfolio-desarrollador-astro/`.
- Meta: Recorre la arquitectura de este portfolio con Astro: páginas estáticas, componentes, imágenes y metadatos. Incluye decisiones reales del código y sus limitaciones.
- Encabezados: H1 título; H2 requisitos y estructura; H2 páginas y componentes; H2 recursos y SEO; H2 decisiones pendientes.
- Enlaces: D, E; propuestas 27 y 28. Evidencia: rutas y fragmentos del repositorio realmente publicado.

### 27. Servir imágenes responsive en Astro sin cambiar su diseño

- Principal: imágenes responsive Astro. Secundarias: WebP, srcset, sizes, LCP.
- Intención: tutorial y caso verificable. URL: `/blog/imagenes-responsive-astro-webp/`.
- Meta: Optimiza la entrega de imágenes en Astro con WebP, srcset y sizes. Comprueba dimensiones, resolución y bytes transferidos manteniendo el tratamiento visual.
- Encabezados: H1 título; H2 recurso y tamaño mostrado; H2 derivados y selección; H2 comprobar calidad visual; H2 medir carga y límites.
- Enlaces: D; propuestas 25 y 26. Evidencia: reutilizar esta auditoría solo con su metodología y limitaciones.

### 28. SEO técnico en un portfolio Astro: canonical, sitemap y autor

- Principal: SEO portfolio Astro. Secundarias: canonical, sitemap, Person, ProfilePage.
- Intención: guía técnica. URL: `/blog/seo-tecnico-portfolio-astro/`.
- Meta: Configura canonical, sitemap y datos de autor en un portfolio Astro. Verifica el HTML compilado y distingue metadatos correctos de resultados reales en buscadores.
- Encabezados: H1 título; H2 identidad y URLs; H2 metadatos y sitemap; H2 schema veraz; H2 validación y Search Console.
- Enlaces: propuestas 26 y 27; E, F. Evidencia: pruebas del build y sin promesas de ranking.

### 29. Documentar una integración para que otra persona pueda mantenerla

- Principal: documentar integración API. Secundarias: README, contratos, operación, recuperación.
- Intención: guía de ingeniería. URL: `/blog/documentar-integracion-api/`.
- Meta: Documenta una integración API con contrato, configuración y recuperación de errores. Prepara un README que permita ejecutar las pruebas sin exponer credenciales.
- Encabezados: H1 título; H2 contrato y alcance; H2 arranque reproducible; H2 operación y fallos; H2 revisión por otra persona.
- Enlaces: B; propuestas 12, 21 y 30. Evidencia: documentación probada desde un entorno limpio.

### 30. De una idea a un proyecto Python que se puede demostrar

- Principal: proyecto Python portfolio. Secundarias: automatización, pruebas, documentación, demo.
- Intención: planificación y proyecto. URL: `/blog/proyecto-python-portfolio-demostrable/`.
- Meta: Convierte una idea de automatización en un proyecto Python demostrable. Acota el problema, prepara datos de prueba y documenta resultados y límites con honestidad.
- Encabezados: H1 título; H2 problema y alcance; H2 primera versión; H2 pruebas y demo; H2 documentación y siguiente iteración.
- Enlaces: A, E; propuestas 12, 25 y 29. Evidencia: demostrar el proyecto antes de atribuirse resultados.

## 9. Autoridad y marca personal

- GitHub: README del perfil con nombre real, dominio personal y repositorios seleccionados; instrucciones ejecutables, licencia, capturas, tests y límites. No crear contribuciones vacías para aparentar actividad.
- LinkedIn: identidad consistente, enlace a la web personal y publicaciones con problemas técnicos, decisiones y pruebas. No inventar cargos ni credenciales.
- YouTube: demostraciones propias reproducibles y enlaces al artículo/repositorio correspondiente. Evitar reutilizar el mismo texto en masa como supuesto contenido nuevo.
- Proyectos: describir entradas, salidas, límites y pruebas. Solicitar URLs reales para añadir navegación de detalle en una tarea posterior autorizada.
- Entorno local: participar en comunidades y encuentros técnicos de Málaga/Andalucía si existe relación real; documentar contribuciones antes de pedir enlaces.
- Studio: enlazar cuando aporta contexto sobre una actividad empresarial real; mantener títulos, identidad y canonical de cada dominio separados. No modificar daovezstudio.com desde este proyecto.
- No comprar enlaces, usar granjas, publicar reseñas falsas, generar páginas locales clonadas ni insertar textos invisibles para posicionar.

## 10. Plan propuesto de 30, 60 y 90 días

### Días 1–30

Revisar y autorizar los cambios locales; después publicar y comprobar respuestas HTTP, caché, redirecciones `www` y `/about/`, y resultados enriquecidos. Configurar Search Console y Bing. Guardar una línea base de consultas, impresiones, clics, CTR y páginas indexadas; no confundir cero datos iniciales con un error. Revisar fechas y tiempos de lectura de A–D. Elegir dos proyectos demostrables y los primeros 3–4 artículos basados en código existente. Volver a medir el LCP de Inicio con la nueva composición.

### Días 31–60

Publicar, solo con aprobación, contenido práctico revisado a un ritmo sostenible (por ejemplo un artículo por semana). Ampliar A–D donde sea útil; añadir enlaces internos únicamente hacia páginas reales. Revisar consultas informacionales frente a empleo/comercial para evitar atraer intención equivocada. Conectar artículos con repositorios y, si se producen, vídeos propios. Examinar cobertura, canonical elegidas por Google y el rendimiento por país España y dispositivo.

### Días 61–90

Revisar datos acumulados y priorizar temas con impresiones relevantes y respuesta editorial real. Mejorar snippets con CTR bajo solo cuando haya muestra suficiente; registrar cada cambio y su fecha. Revisar enlaces externos naturales, documentación y pruebas de proyectos. Actualizar artículos que hayan quedado obsoletos. Evaluar CrUX cuando haya datos suficientes. La lista de 30 propuestas es backlog, no obligación de publicar 30 artículos en 90 días ni una campaña de publicación automática.

## 11. Configurar Google Search Console y Bing

1. Abrir Search Console con la cuenta del propietario y añadir una propiedad de dominio `daovez.dev`.
2. Copiar el registro TXT real que facilite Google y añadirlo al DNS del dominio con autorización del propietario; no se proporciona un token de ejemplo que pueda confundirse con uno válido. No cambiar registros de correo u otros dominios.
3. Esperar propagación y verificar. Si se prefiere propiedad de prefijo de URL, usar exactamente `https://daovez.dev/` y el método de etiqueta HTML.
4. Para la etiqueta HTML, configurar en el entorno de compilación `PUBLIC_GOOGLE_SITE_VERIFICATION` con el contenido real del token; para Bing, `PUBLIC_BING_SITE_VERIFICATION`. Las etiquetas no aparecen si estas variables no están definidas. Son tokens publicados por diseño, no claves de API privadas.
5. Se necesita una compilación/publicación autorizada para que los tokens sean visibles en la web pública; no hay una verificación ya realizada por esta intervención. Usar solo variables del entorno adecuado. Una preview `noindex` no sustituye la verificación de producción.
6. Enviar `https://daovez.dev/sitemap.xml`. Inspeccionar Inicio, la redirección `/about/`, Blog y un artículo; revisar canonical declarada/elegida, renderizado y estado de indexación. Solicitar indexación selectiva cuando proceda, sin prometer plazos.
7. En Bing Webmaster Tools, importar la propiedad desde Search Console si la cuenta lo permite, o añadir/verificar el sitio con el método que facilite Bing. Enviar el mismo sitemap y revisar errores de rastreo. No activar IndexNow con claves ficticias ni sin una necesidad operativa.
8. Revisar informes semanalmente al principio y después de cada publicación relevante. Search Console permite segmentar por país y dispositivo; no se inventan estadísticas por ciudad de Málaga ni se asegura un volumen mínimo.

## 12. Pendientes que requieren otros datos o autorización

- Publicar los cambios, ejecutar las reglas de alojamiento y comprobar las cachés sociales de LinkedIn/WhatsApp/X en la URL publicada. Comprobar tags y descarga de imagen no equivale a haber probado todos esos clientes o purgado sus cachés.
- Tokens reales o DNS para verificar Search Console/Bing; acceso a sus datos de consultas e indexación.
- Lighthouse, validador externo Schema.org/Rich Results y datos de campo CrUX; las fuentes reales ya se comprobaron en local y no hay puntuaciones inventadas.
- Las mediciones históricas de LCP de Sobre mí ya no representan una página independiente; volver a medir Inicio tras publicar el rediseño.
- Contraste del azul eléctrico: no se corrige sin autorización para modificar identidad visual.
- Autorización editorial para ampliar notas, ajustar sus tiempos de lectura, añadir contexto personal comprobable, bylines, ejemplos, enlaces de proyectos y enlaces al perfil desde los artículos.
- URLs de repositorios/demos y verificación operativa de los perfiles públicos; no se ha modificado ninguna cuenta externa.

## 13. Fuentes consultadas

Fuentes oficiales para implementación y criterio (paráfrasis; no se reproducen artículos):

- [Google: canonical y duplicados](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
- [Google: construir y enviar sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
- [Google: ProfilePage](https://developers.google.com/search/docs/appearance/structured-data/profile-page).
- [Google: Article/BlogPosting](https://developers.google.com/search/docs/appearance/structured-data/article).
- [Google: BreadcrumbList](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb).
- [Google: contenido útil](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).
- [Google: políticas contra spam](https://developers.google.com/search/docs/essentials/spam-policies).
- [Google: empezar con Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start).
- [web.dev: Web Vitals y diferencias entre laboratorio y campo](https://web.dev/articles/vitals).
- [Vercel: configuración de redirects y headers](https://vercel.com/docs/project-configuration/vercel-json), consultada también mediante el conector de documentación de Vercel.
- [Google Fonts: archivos y licencias](https://github.com/google/fonts); las URLs exactas descargadas están en `src/assets/fonts/SOURCES.json`.
- [Bing: añadir y verificar un sitio](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b).

Ejemplos de la investigación exploratoria, no métricas de demanda: [empleo Python en España](https://es.linkedin.com/jobs/python-developer-empleos), [empleo de desarrollo en Málaga](https://qosmic.es/empleo/trabajo-desarrollador-malaga), [guía de automatización con IA](https://the-aischool.com/es/guias/automatizacion-con-ia), [formación sobre integración de APIs con Python](https://www.datiacode.com/cursos/python-integracion-apis-servicios). La presencia de estos resultados muestra tipos de intención y de competidor, no acredita volúmenes o dificultad.
