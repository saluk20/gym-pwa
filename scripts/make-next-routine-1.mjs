// Rutina nueva 1 (15 feb 2027): diseño previo a la mutación Josema/Ibon.
import fs from 'node:fs';
import { keyOf } from '../src/lib/exkey.js';
const cur = JSON.parse(fs.readFileSync(new URL('../src/data/routine.json', import.meta.url), 'utf8'));

// 2 mesociclos de 8 semanas con los mismos ejercicios: S1 calibración · S2–5 acumulación · S6–7 choque · descarga al final de cada uno.
const weeks = ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4', 'Semana 5', 'Semana 6', 'Semana 7', 'Descarga 1', 'Semana 9', 'Semana 10', 'Semana 11', 'Semana 12', 'Semana 13', 'Semana 14', 'Semana 15', 'Descarga 2'];

const SPEC = [
  ['Espalda - Trapecio - Bíceps', [
    ['Espalda', 'Remo en máquina agarre neutro unilateral', 4, '6 a 8', '1 a 3', 180],
    ['Espalda', 'Jalón al pecho', 3, '8 a 10', '1 a 3', 180],
    ['Espalda', 'Pullover', 3, '16 a 18', '0 a 1', 45],
    ['Trapecio', 'Elevaciones de hombro', 3, '16 a 18', '0 a 1', 90],
    ['Biceps', 'Curl de biceps Scott', 3, '10 a 12', '0 a 1', 120],
    ['Biceps', 'Curl martillo de pie unilateral', 3, '8 a 10', '0 a 1', 120],
  ]],
  ['Pierna', [
    ['Pierna', 'Sentadilla Hack / Pendular', 4, '8 a 10', '1 a 3', 240],
    ['Pierna', 'Extensor de cuadriceps', 3, '8 a 10', '0 a 1', 180],
    ['Pierna', 'Curl femoral', 3, '10 a 15', '0 a 1', 150],
    ['Pierna', 'Aductores en maquina', 3, '16 a 18', '0 a 1', 45],
    ['Pierna', 'Gemelo en prensa', 3, '16 a 18', '0 a 1', 45],
  ]],
  ['Pecho - Hombro - Tríceps', [
    ['Pecho', 'Press inclinado multipower', 3, '6 a 8', '1 a 3', 240],
    ['Pecho', 'Superior en palanca agarre neutro', 3, '8 a 10', '1 a 2', 180],
    ['Pecho', 'Contractora/Aperturas laterales', 3, '16 a 18', '0 a 1', 45],
    ['Hombro', 'Elevaciones laterales en palanca', 4, '10 a 12', '0 a 1', 150],
    ['Triceps', 'Extensor de codo polea baja katana', 3, '8 a 10', '0 a 2', 150],
    ['Triceps', 'Extensor de codo polea alta rodillas', 2, '10 a 12', '0 a 2', 150],
  ]],
  ['Espalda - Hombro posterior - Bíceps', [
    ['Espalda', 'Remo en T agarre neutro', 4, '6 a 8', '1 a 3', 240],
    ['Espalda', 'Remo unilateral en polea', 3, '8 a 10', '1 a 3', 180],
    ['Espalda', 'Jalón al pecho agarre neutro', 3, '16 a 18', '0 a 2', 45],
    ['Hombro', 'Face pull', 3, '16 a 18', '0 a 1', 45],
    ['Biceps', 'Curl con mancuernas de pie unilateral', 3, '6 a 8', '0 a 1', 150],
    ['Biceps', 'Spider curl barra Z', 3, '10 a 12', '0 a 1', 120],
  ]],
  ['Pecho - Hombro - Tríceps', [
    ['Pecho', 'Press inclinado con mancuernas', 3, '6 a 8', '1 a 3', 240],
    ['Hombro', 'Press de hombro en palanca', 3, '8 a 10', '1 a 3', 150],
    ['Hombro', 'Elevaciones laterales en palanca', 3, '16 a 18', '0 a 1', 45],
    ['Hombro', 'Contractora inversa', 3, '16 a 18', '0 a 1', 45],
    ['Triceps', 'Extensor de codo polea alta tumbado', 3, '10 a 12', '0 a 2', 150],
    ['Triceps', 'Fondos en paralelas', 2, 'fallo', '', 90],
  ]],
];

const last = new Map();
for (const d of cur.days) for (const e of d.exercises) {
  const h = e.history.filter((x) => !x.alt).sort((a, b) => b.w - a.w)[0];
  if (h && (!last.has(keyOf(e.name)) || h.w > last.get(keyOf(e.name)).w)) last.set(keyOf(e.name), h);
}

const days = SPEC.map(([name, exs], di) => ({
  id: `n${di + 1}`, n: di + 1, name,
  exercises: exs.map(([muscle, exName, sets, repText, rir, restSec], ei) => {
    const m = repText.match(/^(\d+) a (\d+)$/);
    const h = last.get(keyOf(exName));
    return {
      id: `n${di + 1}e${ei + 1}`, muscle, name: exName, sets, repText,
      repMin: m ? +m[1] : 0, repMax: m ? +m[2] : null, failure: repText === 'fallo', rir, restSec,
      history: [],
      ...(h ? { seed: { weight: h.weight, reps: h.reps, from: cur.weeks[h.w] } } : {}),
    };
  }),
}));

const out = {
  generatedFrom: 'make-next-routine-1.mjs',
  queueOrder: 1,
  title: 'Rutina Febrero 2027',
  short: 'Feb 2027',
  weeks,
  days,
  changes: [
    'Rutina nueva 1 en la cola: la que acordamos para el 15 feb 2027 (antes de la mutación por vídeos).',
    'Pierna en Día 2: Hack primero, extensor, femoral, aductores y gemelos. Sin abdomen.',
    '16 semanas: 2 mesociclos de 8 (semanas 1–7 y descarga, semanas 9–15 y descarga) con los mismos ejercicios. Pesos de partida desde la rutina actual.',
    'Después viene la Rutina Josema/Ibon (nueva 2) y luego la de 5 días del texto (nueva 3).',
  ],
};

fs.writeFileSync(new URL('../src/data/next-routine.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('next-routine.json (cola 1) OK');