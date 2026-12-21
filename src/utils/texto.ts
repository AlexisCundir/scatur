/** Minúsculas y sin tildes: "Potosí" → "potosi". Sirve para buscar sin preocuparse por acentos. */
export const normalizar = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
