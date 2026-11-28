/** RIR sugerido por serie a partir del rango del ejercicio (p. ej. «2 a 0»: baja de serie en serie). */
export function rirForSet(ex, setIndex, totalSets) {
  const r = String(ex.rir ?? '').trim();
  if (!r || ex.failure) return null;
  const range = r.match(/^(\d+)\s*a\s*(\d+)$/);
  if (range) {
    const hi = +range[1];
    const lo = +range[2];
    if (totalSets <= 1) return lo;
    return Math.round(hi + ((lo - hi) * setIndex) / (totalSets - 1));
  }
  const one = r.match(/^(\d+)$/);
  if (one) return +one[0];
  return null;
}