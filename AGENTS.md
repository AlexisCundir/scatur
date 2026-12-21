# SCATUR — Guía para asistentes de IA y programadores

Sitio web público de **SCATUR**, agencia/operador turístico de Bolivia. Estático, en español, publicado en GitHub Pages. Este archivo da contexto a cualquier IA (Claude Code, Cursor, Copilot, Codex…) que haga cambios. Para quien administra contenido sin programar, ver `docs/MANTENIMIENTO.md`.

## Stack y comandos

- Astro 7 (salida estática) · Tailwind CSS v4 · TypeScript estricto · GSAP (npm).
- `npm run dev` (http://localhost:4321/scatur/) · `npm run check` (astro check) · `npm run build` · `npm run preview`.
- **Antes de dar un cambio por terminado: `npm run check` y `npm run build` deben pasar sin errores.**
- Alias `@/` = `src/`. Sin base de datos ni servidor: todo es contenido estático + JS en el navegador.

## Reglas que no se rompen

1. **El sitio vive bajo `base: '/scatur'`.** Todo enlace o ruta interna se escribe con `url('/ruta')` (`src/utils/url.ts`); las imágenes de `public/img/` con `img('archivo.jpg')` (`src/utils/img.ts`). Nunca `href="/paquetes"` a secas.
2. **El contenido va en `src/data/`, no en los componentes.** Si un texto, número, foto o lista puede cambiar, debe salir de un archivo de datos tipado. Los componentes solo lo dibujan.
3. **Separación:** contenido → `src/data/` · aspecto → `src/styles/` · comportamiento → `src/scripts/`. No poner `<script>` o estilos largos dentro de componentes si ya existe el archivo correspondiente.
4. **Tailwind v4 + CSS propio:** los colores y la tipografía son tokens en `src/styles/tokens.css` (`--color-primary`, `--font-size-base`, `--color-text`…). No escribir colores hex sueltos si existe un token. El CSS de componentes está en `src/styles/components/*.css` y se importa en `src/styles/global.css` con `layer(components)`.
5. **Animaciones:** GSAP se registra una sola vez en `src/scripts/gsap.ts`; importar siempre desde `@/scripts/gsap`. Respetar `prefersReducedMotion()`. Aparición al hacer scroll: atributo `data-reveal`.
6. **Sin JS el sitio debe seguir siendo legible** (mejora progresiva): el contenido existe en el HTML; el JS lo mejora.
7. **Todo el texto visible está en español** (es-BO). Nombres de variables y datos del dominio también van en español (`paquetes`, `destinos`, `consulta`…).
8. **No inventar datos de negocio:** precios, números de teléfono, fotos, testimonios, datos de paquetes. Si falta uno, dejarlo con `// TODO(SCATUR): …` y avisarlo; no rellenar con algo verosímil. Los campos `pendiente` de un paquete son notas internas y no se muestran.
9. **No subir secretos ni credenciales.** El sitio no usa ninguna.

## Mapa del proyecto

```
src/
  data/        contenido editable (ver tabla abajo)
  pages/       rutas: index, nosotros, contacto, boletos-aereos, cruceros, visa,
               asistencia-viajero, paquetes/ (index + [slug])
  components/  layout/ (Header, Footer, PageHero…), sections/ (HeroHome, Carousel…),
               cards/, ui/ (MiViaje, AsistenteConsulta, EscenaIlustrada, ImagenPaquete…)
  scripts/     main.ts (arranque común), carousel.ts, hero.ts, paquetes.ts, consulta.ts,
               mascota/ (máquina de estados, globo, movimiento, renderers), viaje/ (cotizador)
  styles/      tokens.css, base.css, global.css, components/, pages/
  utils/       url.ts, img.ts, imagenes.ts, texto.ts
  assets/      destinos/ (fotos de paquetes, ver GUIA-IMAGENES.md), icons/
public/        iconos/, logos/, mascota/, img/ (se sirven tal cual)
docs/          MANTENIMIENTO.md (manual para administradores)
```

### Dónde está cada dato

| Dato | Archivo |
|---|---|
| Teléfono, WhatsApp, correo, redes, servicios (menú/footer) | `src/data/site.ts` |
| Fotos de hero, banners y franja del footer | `src/data/imagenes.ts` |
| Catálogo de paquetes (SB y nacionales) | `src/data/paquetes.ts` |
| Destinos frecuentes de inicio | `src/data/destinos.ts` |
| Testimonios · Equipo · Estadísticas · Aliados | `testimonios.ts` · `equipo.ts` · `estadisticas.ts` · `aliados.ts` |
| Preguntas de los asistentes (boletos, cruceros, asistencia, visa) | `src/data/consultas.ts` |
| Mensajes de la mascota · datos por lugar | `src/data/mascota.ts` · `src/data/lugaresMascota.ts` |

## Piezas con lógica que conviene entender

- **Catálogo (`paquetes.ts`):** `Paquete` con `slug` único (no cambiarlo una vez publicado: es la URL y la clave de la foto), `linea` (`sb` | `nacional`), `regiones`, `destinos`, `escena`, itinerario, etc. Las páginas `/paquetes` y `/paquetes/[slug]` se generan solas desde ahí. Filtros por atributos `data-*` (`scripts/paquetes.ts`).
- **Imágenes de paquetes (`utils/imagenes.ts`):** busca `src/assets/destinos/<slug>.jpg`, luego `<escena>.jpg`; si no hay, dibuja la ilustración SVG de `EscenaIlustrada.astro`.
- **"Mi viaje" (`scripts/viaje/`):** cotizador con arrastrar y soltar. Regla: un programa SB es exclusivo; los nacionales se combinan. Guarda en `localStorage` (`scatur:mi-viaje:v1`). `construirPayload()` genera el JSON para el futuro sistema de gestión; se envía por POST a `site.cotizadorEndpoint` si no está vacío. Siempre termina en WhatsApp.
- **Asistentes (`consulta.ts` + `AsistenteConsulta.astro`):** dirigidos por `data/consultas.ts`. Tipos de paso: `opciones`, `multiple`, `texto`, `telefono`, `fecha`, `contador`, `largo`; `activo`, `requerido`, `soloSi`. Al terminar abren `wa.me` con el mensaje armado. Todo texto se inserta con `textContent` (nunca `innerHTML`).
- **Carrusel giratorio (`scripts/carousel.ts`):** anillo con clones. Se configura con `TARJETAS_VISIBLES`; el tamaño del anillo y la ocultación de las tarjetas de atrás se calculan solos. Las tarjetas ocultas no se pintan (rendimiento): no revertir.
- **Mascota Scaturito (`scripts/mascota/`):** máquina de estados `idle | walking | dragging | talking`. Todo cambio de estado pasa por `setMascotaState()`. Mensajes y tiempos en `data/mascota.ts`. API pública: `decir({ texto, enlace? })`.
- **Hero de inicio (`scripts/hero.ts`):** carrusel con fundido; diapositivas en `data/imagenes.ts`.

## Cómo hacer cambios típicos

- **Agregar un paquete:** copiar un bloque de `paquetes.ts`, nuevo `slug`; (opcional) foto `src/assets/destinos/<slug>.jpg`; (opcional) frases de sus lugares en `lugaresMascota.ts` (el nombre debe coincidir con `destinos`).
- **Agregar una consulta/servicio nuevo:** definirla en `consultas.ts`; crear la página duplicando `src/pages/cruceros.astro` (cambiar `consulta="…"` y textos); agregar el servicio en `site.ts` (`servicios`) y su banner en `imagenes.ts`.
- **Agregar una página:** archivo en `src/pages/`, usar `Layout`, `PageHero`, `Breadcrumb`; enlazar con `url()`.
- **Cambiar colores/fuente/tamaño global:** solo `src/styles/tokens.css`.

## Convenciones

- Comentarios de cabecera en español explicando *qué hace el archivo* y *cómo se edita*; mantener ese estilo en archivos nuevos.
- **Commits:** una sola línea `tipo: descripción en español`, sin scope ni cuerpo. Tipos: `feat`, `fix`, `refactor`, `chore`. Ejemplo: `fix: corrige enlace roto en el footer`.
- Ramas: `main` publica el sitio (GitHub Actions → GitHub Pages). Trabajar en ramas y hacer merge.
- Cambios pequeños y revisables; no reformatear archivos que no se tocan.

## Pendientes conocidos (no "arreglar" inventando)

- Fotos de ejemplo (Unsplash) en `imagenes.ts`; testimonios y equipo de ejemplo; URLs de redes provisionales.
- El número de WhatsApp de `site.ts` debe confirmarse con SCATUR.
- `scripts/contacto.ts` simula el envío del formulario de contacto.
- Datos por validar del catálogo: SB008, SB007 (15D/14N), Gran Lípez.
- Idiomas EN/PT/FR desactivados hasta tener traducciones.
