# Manual de mantenimiento — Sitio web SCATUR

Guía para quien administre el sitio. **Casi todo se cambia editando archivos de `src/data/`**, sin tocar el diseño ni el código.

## 0. Cómo publicar un cambio

1. Edita el archivo indicado en esta guía.
2. Revisa en local: `npm run dev` (abre `http://localhost:4321/scatur/`).
3. Valida: `npm run build` (si falla, el mensaje dice el archivo y la línea).
4. Publica:
   ```bash
   git add -A src public
   git commit -m "fix: descripción corta del cambio"
   git push
   ```
   Al hacer push a `main`, GitHub Actions publica solo (tarda 1–2 minutos).

Formato de commits: una línea `tipo: descripción en español`. Tipos: `feat` (algo nuevo), `fix` (corrección), `refactor`, `chore`.

## 1. Mapa rápido: "quiero cambiar…"

| Quiero cambiar… | Archivo |
|---|---|
| Teléfono, WhatsApp, correo, dirección, redes, mapa | `src/data/site.ts` |
| Menú de servicios y tarjetas de servicios de inicio | `src/data/site.ts` (`servicios`) |
| Cualquier foto grande (hero, banners, franja del footer) | `src/data/imagenes.ts` |
| Paquetes (precios, días, itinerarios, qué incluye) | `src/data/paquetes.ts` |
| Fotos de los paquetes | carpeta `src/assets/destinos/` (ver `GUIA-IMAGENES.md`) |
| Qué paquetes salen en "Destinos frecuentes" | `src/data/destinos.ts` |
| Testimonios de viajeros | `src/data/testimonios.ts` |
| Equipo (nombres, cargos, fotos) | `src/data/equipo.ts` |
| Cifras (+500 viajeros, etc.) | `src/data/estadisticas.ts` |
| Logos de empresas aliadas | `src/data/aliados.ts` + `public/logos/` |
| Textos de Nosotros | `src/data/nosotros.ts` y `src/data/pilares.ts` |
| Preguntas de los asistentes (boletos, cruceros, asistencia, visa) | `src/data/consultas.ts` |
| Lo que dice la mascota | `src/data/mascota.ts` |
| Datos curiosos de cada lugar (mascota en paquetes) | `src/data/lugaresMascota.ts` |
| Tamaño, fuente y color global del texto | `src/styles/tokens.css` |
| Colores de marca | `src/styles/tokens.css` |

## 2. Datos generales — `site.ts`

- `whatsappNumero`: solo dígitos con código de país, **sin + ni espacios** (ej. `59163162160`). Lo usan el botón de WhatsApp, los asistentes y "Mi viaje".
- `telefonoVisible`, `email`, `direccion`, `mapaUrl`: se muestran en footer y contacto.
- `redes`: URLs de Facebook, Instagram y TikTok.
- `servicios`: nombre, enlace, icono y descripción de cada servicio. Para agregar uno, copia un bloque. Aparece en el menú, el footer y el carrusel de inicio.
- `cotizadorEndpoint`: URL del sistema (Nest/Next) que recibirá las cotizaciones de "Mi viaje". Vacío = solo WhatsApp.

## 3. Imágenes

### Imágenes de página — `src/data/imagenes.ts`
- `heroInicio`: lista de diapositivas del carrusel de inicio. Cada una lleva `src` (foto), `alt`, `lugar` (texto que aparece abajo) y opcionalmente `posicion`. Para agregar una, copia una línea. Sin foto, se puede poner `escena: 'titicaca'` (ilustración de marca).
- `paginas.*`: foto de fondo del banner de cada página (nosotros, boletos, asistencia, cruceros, visa, paquetes).
- `bannerFooter`: la franja con imagen sobre el footer.
- Una foto puede ser:
  - una URL completa (`https://…`), o
  - un archivo en `public/img/` (se escribe solo el nombre, ej. `uyuni.jpg`).
- **Peso:** usa fotos de máximo ~300 KB, ancho 1600 px para banners. Fotos pesadas hacen lenta la página. Herramienta útil: squoosh.app.

### Fotos de paquetes — `src/assets/destinos/`
- `<slug-del-paquete>.jpg` → foto propia de ese paquete (ej. `sb001.jpg`).
- `<escena>.jpg` → foto para todos los paquetes de ese paisaje (ej. `salar.jpg`).
- Si no hay ninguna, se usa una ilustración de marca. Detalle completo en `GUIA-IMAGENES.md` de esa carpeta.

### Equipo
En `src/data/equipo.ts`, campo de foto: nombre de archivo en `public/img/` o URL.

## 4. Paquetes — `src/data/paquetes.ts`

Cada paquete es un bloque con: `slug` (identificador único, no se repite ni se cambia una vez publicado), `codigo`, `linea` (`sb` o `nacional`), `titulo`, `resumen`, `dias`, `noches`, `regiones`, `destinos`, `escena`, `temas`, y detalle (`itinerario`, `servicios`, `noIncluye`, `opcionales`, `notas`).

- Para **agregar** un paquete: copia uno parecido, cambia el `slug` y los datos. Aparece solo en `/paquetes`, con su página de detalle.
- Para **quitar** uno: borra el bloque.
- `pendiente`: nota interna; **no se muestra** en el sitio.
- Un programa SB es exclusivo en "Mi viaje" (no se combina con otros); los nacionales sí se combinan.
- Los filtros (línea, región, duración) se calculan solos.

### Destinos frecuentes (inicio) — `src/data/destinos.ts`
Lista de `slug` de paquetes (+ `insignia` opcional, el texto rojo sobre la foto). El orden de la lista es el del carrusel.

## 5. Testimonios — `src/data/testimonios.ts`

Se cargan a mano (no se conectan a Facebook/Instagram: sus APIs exigen revisión de Meta y pueden dejar de funcionar).

Cada testimonio: `nombre`, `lugar`, `texto`, `fuente` (`facebook`, `instagram`, `google`…), `enlace` (a la publicación original) y `destacado`.
- `MAX_INICIO` define cuántos salen en inicio; se eligen los marcados `destacado`.
- **Buenas prácticas:** pedir permiso al cliente, copiar el texto sin modificarlo, y poner siempre el enlace a la publicación original.

## 6. Textos, tamaño, fuente y color globales — `src/styles/tokens.css`

Al inicio del archivo, bloque `:root`:
- `--font-size-base` → tamaño base del texto (16px). Todo el sitio escala con él.
- `--color-text` → color del texto.
- `--font-primary` / `--font-secondary` → fuentes.
- `--color-primary`, `--color-accent`, `--color-gold`, etc. → colores de marca.

Si se cambia de fuente y es de Google Fonts, hay que agregarla también en `src/layouts/Layout.astro`.

## 7. Asistentes de consulta — `src/data/consultas.ts`

Cuatro consultas (boletos, cruceros, asistencia, visa), cada una una lista de pasos. El cliente responde una pregunta por pantalla y al final se abre WhatsApp con el mensaje armado.

Lo que pueden decidir los supervisores, por paso:
- `activo: false` → el paso desaparece (ej.: no pedir fecha de ida ni pasajeros).
- `requerido: false` → el cliente puede "Omitir".
- Mover un paso arriba o abajo cambia el orden.
- `pregunta`, `ayuda`, `opciones`, `sugerencias`: textos que ve el cliente.
- `etiqueta`: nombre del dato en el mensaje de WhatsApp.
- `soloSi`: el paso aparece solo según una respuesta previa.

Tipos de paso: `opciones`, `multiple`, `texto`, `telefono`, `fecha`, `contador`, `largo`.

Para crear una consulta nueva (ej. "Hoteles"): agregarla en `consultas.ts`, duplicar `src/pages/cruceros.astro` y cambiar `consulta="…"`, y sumar el servicio en `site.ts`.

## 8. Mascota Scaturito

### Mensajes — `src/data/mascota.ts`
- `bienvenida`: mensaje de la primera visita.
- `dialogosPorRuta`: mensajes según la página (`'/'` = inicio, `'/paquetes/*'` = todas las páginas debajo).
- `dialogosGenerales`: mensajes para cualquier página.
- `dialogo.charlaCadaMs` (10000 = 10 s; `0` la apaga) y `charlaMaxPorVisita`.
- Tamaño de la burbuja y de la mascota: `src/styles/components/mascota.css`.
- Imágenes de las poses: `public/mascota/` y `spritesPorEstado` en `mascota.ts`.
- Para que diga algo al pasar el mouse sobre cualquier botón o enlace: agregar `data-mascota-tip="texto"` al elemento.

### Datos por lugar — `src/data/lugaresMascota.ts`
Al pasar el mouse por un paquete, dice una frase de uno de sus lugares. Se agrega un lugar escribiendo su nombre **igual que en `destinos` del paquete** y una o más frases cortas. Si un paquete no tiene lugares con frase, usa la de su región. Deben ser datos verificados.

## 9. Carruseles — `src/scripts/carousel.ts`

Constantes al inicio del archivo:
- `TARJETAS_VISIBLES`: cuántas tarjetas se ven a la vez (3, 5 o 7). El anillo se ajusta solo al agregar o quitar tarjetas.
- `OPACIDAD_CURVA`: qué tan visibles son las tarjetas laterales.
- `OCULTAR_DESDE`: normalmente `null` (automático).
- `DURACION_S` (velocidad del giro), `INCLINACION`, `ESCALA_FONDO`.
- Autoplay: atributo `autoplay` en el uso del componente (`0` = sin giro automático).

## 10. Cómo está organizado el proyecto

```
src/
  data/         ← contenido editable (esta guía)
  pages/        ← una página por archivo (index, nosotros, paquetes/, …)
  components/   ← layout/ (header, footer), sections/, cards/, ui/
  scripts/      ← comportamiento (carrusel, hero, mascota/, viaje/, consulta.ts)
  styles/       ← tokens.css (colores/tipografía), base.css, components/, pages/
  assets/       ← imágenes que Astro optimiza (destinos/, icons/)
public/         ← archivos servidos tal cual (iconos/, logos/, mascota/, img/)
docs/           ← esta guía
```

Reglas:
- **Contenido** → `src/data/`. **Aspecto** → `src/styles/`. **Comportamiento** → `src/scripts/`.
- Los enlaces internos siempre con `url('/ruta')` (el sitio vive bajo `/scatur`).
- Animaciones: atributo `data-reveal="up"` en un elemento para que aparezca al hacer scroll.

## 11. Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| El build falla con "no existe la propiedad…" | Un campo mal escrito o faltante en un archivo de `src/data/`. Leer archivo y línea del error. |
| Una imagen no aparece | Nombre mal escrito (mayúsculas cuentan) o archivo no está en `public/img/`. |
| La foto de un paquete no cambia | El nombre no coincide con el `slug` (o la escena) exacto. |
| El cambio no se ve online | Esperar 1–2 min; revisar la pestaña *Actions* de GitHub. |
| Enlaces rotos solo en línea | Falta `url('…')` en un enlace interno. |
| La página carga lenta | Fotos muy pesadas: comprimir a ~300 KB. |

## 12. Hacer cambios con ayuda de una IA

En la raíz del repositorio están `AGENTS.md` y `CLAUDE.md`: son el "manifiesto" del proyecto para asistentes de IA (Claude Code, Cursor, Copilot, Codex…). Explican el stack, las reglas (rutas con `url()`, contenido en `src/data/`, no inventar datos) y dónde está cada cosa.
- **Claude Code** lee `CLAUDE.md` automáticamente (que importa `AGENTS.md`). Otras herramientas leen `AGENTS.md`.
- Con otra IA (ej. un chat), pegar el contenido de `AGENTS.md` al inicio de la conversación.
- Si cambia algo importante del proyecto (una regla, una carpeta, un archivo de datos), actualizar `AGENTS.md` en el mismo commit.
- Toda IA debe terminar su trabajo con `npm run check` y `npm run build` sin errores, y una persona debe revisar el cambio antes del merge a `main`.

## 13. Contacto técnico y respaldo

- Repositorio: `github.com/AlexisCundir/scatur` (rama `main` publica el sitio).
- Antes de cambios grandes, crear una rama: `git switch -c cambio-nombre`.
- Para volver atrás: `git revert <commit>`.
