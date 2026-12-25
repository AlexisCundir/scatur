// =====================================================================
// optimizar-fotos.mjs — Comprime las fotos originales y las deja en el sitio
//
// USO (desde la carpeta raíz del proyecto):
//   npm run fotos -- "C:\ruta\FOTOS SB PAQUETES" "C:\ruta\FOTOS PORTADA SCATUR"
//
// Qué hace:
//   1. Lee todas las fotos de las carpetas indicadas (las originales NO se tocan).
//   2. Las que aparecen en el MAPA de abajo se reducen y se guardan donde el sitio las usa:
//        'paquete' → src/assets/destinos/<nombre>.jpg   (1600 px de ancho; Astro las optimiza más al compilar)
//        'img'     → public/img/<nombre>.jpg  (2200 px) + <nombre>-m.jpg (900 px, versión para celular)
//   3. Muestra cuánto pesaba cada una, cuánto pesa ahora y qué quedó sin usar.
//
// PARA CAMBIAR QUÉ FOTO VA DÓNDE: edita el MAPA (nombre del archivo original → destinos).
//   exacto:  el nombre del archivo, sin extensión, en minúsculas.   Ej: 'sb 001'
//   empieza: para nombres largos, solo el comienzo.                Ej: 'plaza-murillo'
// Los originales (300 MB) NO deben guardarse dentro del repositorio.
// =====================================================================
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const MAPA = [
  // ── Programas SB: la foto principal y las extras que pasan en la tarjeta (sb001, sb001-2, sb001-3…) ──
  { empieza: 'recreational-vehicle', salidas: [['paquete', 'salar-4'], ['img', 'inicio/uyuni-espejo']] },
  { exacto: 'sb 001(1)', salidas: [['paquete', 'sb001-2']] },
  { exacto: 'sb 002', salidas: [['paquete', 'sb002']] },
  { exacto: 'sb 002(1)', salidas: [['paquete', 'sb002-2']] },
  { exacto: 'sb 003', salidas: [['paquete', 'sb003']] },
  { exacto: 'sb 003(1)', salidas: [['paquete', 'sb003-2']] },
  { exacto: 'sb 004', salidas: [['paquete', 'sb004']] },
  { exacto: 'sb 004(1)', salidas: [['paquete', 'sb004-2']] },
  { exacto: 'sb 004(2)', salidas: [['paquete', 'sb004-3'], ['paquete', 'roca']] },
  { exacto: 'sb 005', salidas: [['paquete', 'sb005']] },
  { exacto: 'sb 005 (florian delee)', salidas: [['paquete', 'sb005-2']] },
  { exacto: 'sb 005 (nair cristopher)', salidas: [['paquete', 'sb005-3']] },
  { exacto: 'sb 006', salidas: [['paquete', 'sb006']] },
  { exacto: 'sb 006 (julia volk)', salidas: [['paquete', 'sb006-2']] },
  { exacto: 'sb 007', salidas: [['paquete', 'sb007']] },
  { exacto: 'sb 007(1)', salidas: [['paquete', 'sb007-2'], ['paquete', 'lagunas']] },
  { exacto: 'sb 007(2)', salidas: [['paquete', 'sb007-3']] },
  // SB 008: todavía no hay foto → usa la de su escena (lagunas)

  // ── Fotos compartidas por paisaje (paquetes nacionales). "-2", "-3"… = fotos extra que van pasando ──
  { empieza: 'photo_2023-09-2', salidas: [['paquete', 'salar']] },
  { empieza: 'cactus-in-bolivia', salidas: [['paquete', 'salar-2']] },
  { empieza: 'piles-of-salt', salidas: [['paquete', 'salar-3'], ['img', 'paginas/paquetes']] },
  { empieza: 'recreational-vehicle', salidas: [['paquete', 'salar-4']] },
  { empieza: 'lake-titicaca-and-copacabana', salidas: [['paquete', 'titicaca'], ['img', 'paginas/footer']] },
  { empieza: 'aerial-shot-of-the-cerro-calvario', salidas: [['paquete', 'titicaca-2'], ['img', 'inicio/copacabana']] },
  { empieza: 'photo_2022-12-13', salidas: [['paquete', 'titicaca-3']] },
  { empieza: 'plaza-murillo', salidas: [['paquete', 'ciudad'], ['img', 'paginas/nosotros']] },
  { empieza: 'woman-enjoying-the-views-over-sucre', salidas: [['paquete', 'ciudad-2'], ['img', 'inicio/sucre']] },
  { empieza: 'kalasasaya', salidas: [['paquete', 'arqueologia'], ['img', 'inicio/tiwanaku']] },
  { empieza: 'tiwanaku-bolivia', salidas: [['paquete', 'arqueologia-2']] },
  { empieza: 'jungle-in-bolivia', salidas: [['paquete', 'selva']] },
  { exacto: 'img-20221005-wa0016', salidas: [['paquete', 'selva-2']] },
  { exacto: 'img-20221005-wa0002', salidas: [['paquete', 'pampa']] },
  { empieza: 'chacaltaya', salidas: [['paquete', 'altiplano'], ['img', 'inicio/chacaltaya']] },
  { empieza: 'santa-cruz-la-laguna', salidas: [['paquete', 'roca-2']] },
  { empieza: 'village-in-bolivia', salidas: [['paquete', 'misiones']] },       // ← revisar: ¿es de la Chiquitania?
  { empieza: 'whatsapp image 2022-10-20', salidas: [['paquete', 'vinedo']] },   // ← revisar: ¿es Tarija?
];

// Fotos que NO se deben usar (no aparecen en el aviso de "sin usar")
const IGNORAR = [
  'skydivers', // Reichenbach / Berna: es de Suiza, no de Bolivia
];

const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);
const raiz = process.cwd();
const carpetas = process.argv.slice(2);
if (!carpetas.length || !fs.existsSync(path.join(raiz, 'src'))) {
  console.error('Uso (desde la raíz del proyecto):  npm run fotos -- "<carpeta 1>" "<carpeta 2>"');
  process.exit(1);
}

// Se compara sin mayúsculas ni espacios: 'SB 001 (1)' y 'sb001(1)' son lo mismo
const limpio = (t) => t.toLowerCase().replace(/\s+/g, '');
const clave = (f) => limpio(path.parse(f).name);
const coincide = (e, k) => (e.exacto ? limpio(e.exacto) === k : k.startsWith(limpio(e.empieza)));
const mb = (b) => (b / 1048576).toFixed(2) + ' MB';
const kb = (b) => Math.round(b / 1024) + ' KB';

const archivos = carpetas.flatMap((c) =>
  fs.readdirSync(c, { withFileTypes: true })
    .filter((d) => d.isFile() && EXT.has(path.extname(d.name).toLowerCase()))
    .map((d) => path.join(c, d.name)),
);

async function guardar(origen, destino, ancho, calidad) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const info = await sharp(origen).rotate().resize({ width: ancho, withoutEnlargement: true })
    .jpeg({ quality: calidad, mozjpeg: true }).toFile(destino);
  return info.size;
}

const cubiertas = new Set();
const sinUsar = [];
let antes = 0, despues = 0;

for (const f of archivos) {
  const k = clave(f);
  const e = MAPA.find((m) => coincide(m, k));
  if (!e) { if (!IGNORAR.some((x) => k.startsWith(limpio(x)))) sinUsar.push(path.basename(f)); continue; }
  const pesoOrig = fs.statSync(f).size;
  antes += pesoOrig;
  const { width: ancho0 = 0, height: alto0 = 0 } = await sharp(f).metadata();
  const partes = [];
  for (const [tipo, nombre] of e.salidas) {
    cubiertas.add(nombre);
    if (tipo === 'paquete') {
      const s = await guardar(f, path.join(raiz, 'src/assets/destinos', `${nombre}.jpg`), 1600, 78);
      despues += s; partes.push(`${nombre}.jpg ${kb(s)}`);
    } else {
      const s1 = await guardar(f, path.join(raiz, 'public/img', `${nombre}.jpg`), 2200, 80);
      const s2 = await guardar(f, path.join(raiz, 'public/img', `${nombre}-m.jpg`), 900, 68);
      despues += s1 + s2; partes.push(`${nombre}.jpg ${kb(s1)} (+móvil ${kb(s2)})`);
    }
  }
  const esPortada = e.salidas.some(([t]) => t === 'img');
  const aviso = esPortada && ancho0 < 1920 ? `   ⚠ solo ${ancho0}px de ancho: se verá borrosa en portada/banner (busca una más grande)` : '';
  console.log(`✔ ${path.basename(f)}  ${ancho0}×${alto0}  ${mb(pesoOrig)}  →  ${partes.join(' · ')}${aviso}`);
}

console.log(`\nResumen: ${mb(antes)} de originales usados → ${mb(despues)} en el sitio.`);
const falta = MAPA.flatMap((m) => m.salidas.map((s) => s[1])).filter((n) => !cubiertas.has(n));
if (falta.length) console.log('\n⚠ Salidas del MAPA sin foto de origen (revisa nombres):', [...new Set(falta)].join(', '));
if (sinUsar.length) console.log(`\nFotos que NO se usaron (${sinUsar.length}) — puedes agregarlas al MAPA:\n  - ` + sinUsar.join('\n  - '));
