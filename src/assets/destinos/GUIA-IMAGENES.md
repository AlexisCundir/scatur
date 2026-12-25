# Fotos de los paquetes

> **Fotos pesadas (de la cámara o de bancos de imágenes):** no las copies directo al repositorio.
> Usa `npm run fotos -- "<carpeta de originales>"` (ver `herramientas/optimizar-fotos.mjs`):
> las reduce (de ~8 MB a ~300 KB) y las deja con el nombre correcto en este mismo lugar.
> Para cambiar qué foto va a qué paquete, edita el `MAPA` al inicio de ese archivo.

Copia aquí las fotos y listo: **no hay que tocar código**. Si una foto no existe,
el sitio dibuja una ilustración de marca (EscenaIlustrada.astro).

## Nombres de archivo (el primero que exista gana)
1. `<slug>.jpg`   → foto propia de UN paquete. Ej.: `sb008.jpg`, `toro-toro.jpg`
2. `<escena>.jpg` → foto compartida por todos los paquetes de ese paisaje:

| Archivo          | Se usa en                                                        |
|------------------|------------------------------------------------------------------|
| `altiplano.jpg`  | Huayna Potosí, Pico Austria, Juri Khota, Condoriri, Chacaltaya, SB006 |
| `salar.jpg`      | Salar de Uyuni (express, historia), SB001, SB004                 |
| `lagunas.jpg`    | Lagunas de colores, Gran Lípez, SB008                            |
| `titicaca.jpg`   | Copacabana (3 paquetes), SB002, SB003                            |
| `ciudad.jpg`     | La Paz Full Day, SB005                                           |
| `arqueologia.jpg`| Tiwanaku                                                         |
| `selva.jpg`      | Madidi, Villa Tunari, Güembé, La Rinconada                       |
| `pampa.jpg`      | Pampas de Rurrenabaque, SB007                                    |
| `roca.jpg`       | Toro Toro, Samaipata, Chochís, Los Volcanes, Roboré              |
| `misiones.jpg`   | Misiones Jesuíticas                                              |
| `vinedo.jpg`     | Los 5 paquetes de Tarija                                         |

## Varias fotos por paquete (mini hero)
Si hay más de una foto, en la tarjeta pasan solas con fundido (y en la página del paquete):
- `sb001.jpg`, `sb001-2.jpg`, `sb001-3.jpg` … → fotos de ese paquete, en ese orden.
- `salar.jpg`, `salar-2.jpg` … → fotos del paisaje (las usan los paquetes que no tienen fotos propias).
- Para mezclar lugares en un paquete: lista a medida en `src/data/galerias.ts`.
- Velocidad: `INTERVALO_MS` en `src/scripts/minihero.ts`.

Formatos: jpg, jpeg, png, webp, avif. Horizontales, ~1600×1000 px (Astro las
optimiza solas a WebP y varios tamaños).

## Dónde conseguirlas
- Unsplash y Pexels: gratis, uso comercial permitido, sin atribución obligatoria.
- Wikimedia Commons: muy buen material de Bolivia, pero casi siempre exige
  atribución (CC BY / CC BY-SA). Anota autor y licencia en `CREDITOS.md`.
- Verifica la licencia de cada foto antes de publicarla.
- Cuando SCATUR tenga fotos propias, cópialas como `<slug>.jpg` y reemplazan a las genéricas.
