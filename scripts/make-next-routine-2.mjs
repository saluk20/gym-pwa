// Rutina nueva 2: mutación Josema Beast + Ibon (después de terminar la rutina 1).
import fs from 'node:fs';
import { keyOf } from '../src/lib/exkey.js';
const R = (p) => JSON.parse(fs.readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8'));
const prev = R('next-routine.json');

const weeks = prev.weeks;

const SPEC = [
  ['Espalda - Trapecio - Bíceps', [
    ['Espalda', 'Jalón al pecho agarre neutro', 3, '8 a 12', '1 a 3', 180],
    ['Espalda', 'Remo en T', 4, '6 a 8', '2 a 0', 240],
    ['Espalda', 'Pullover con cuerda', 3, '10 a 12', '0 a 1', 90],
    ['Trapecio', 'Elevaciones de hombro', 3, '10 a 12', '0 a 1', 120],
    ['Hombro', 'Contractora inversa', 3, '12 a 16', '0 a 1', 60],
    ['Biceps', 'Curl con mancuernas de pie unilateral', 3, '6 a 8', '1 a 0', 150],
    ['Biceps', 'Curl martillo de pie unilateral', 3, '8 a 10', '0 a 1', 120],
  ]],
  ['Pierna', [
    ['Pierna', 'Extensor de cuadriceps', 3, '10 a 12', '1 a 0', 120],
    ['Pierna', 'Curl femoral', 3, '10 a 15', '1 a 0', 150],
    ['Pierna', 'Aductores en maquina', 3, '10 a 12', '0 a 2', 90],
    ['Pierna', 'Sentadilla Hack / Pendular', 4, '8 a 10', '2 a 0', 240],
    ['Pierna', 'Peso muerto rumano', 3, '8 a 10', '2 a 0', 180],
    ['Pierna', 'Gemelo en prensa', 4, '12 a 16', '0 a 1', 60],
  ]],
  ['Pecho - Hombro - Tríceps', [
    ['Pecho', 'Press inclinado multipower', 3, '6 a 8', '2 a 0', 240],
    ['Pecho', 'Superior en palanca agarre neutro', 3, '8 a 10', '1 a 0', 180],
    ['Pecho', 'Contractora/Aperturas laterales', 3, '12 a 16', '0 a 1', 90],
    ['Hombro', 'Elevaciones laterales en palanca', 4, '8 a 12', '0 a 1', 90],
    ['Triceps', 'Extensor de codo polea baja katana', 3, '8 a 10', '1 a 0', 150],
    ['Triceps', 'Extensor de codo polea alta rodillas', 2, '10 a 12', '1 a 0', 150],
    ['Triceps', 'Fondos en paralelas', 2, 'fallo', '', 45],
  ]],
  ['Espalda - Hombro - Bíceps', [
    ['Espalda', 'Remo unilateral en polea', 3, '8 a 10', '1 a 3', 180],
    ['Espalda', 'Remo en T', 3, '6 a 8', '1 a 0', 180],
    ['Espalda', 'Jalón al pecho agarre neutro', 3, '12 a 16', '0 a 1', 60],
    ['Espalda', 'Extensión lumbar en banco', 3, '10 a 15', '0 a 1', 90],
    ['Trapecio', 'Elevaciones de hombro', 2, '12 a 16', '0 a 1', 90],
    ['Biceps', 'Spider curl barra Z', 3, '6 a 8', '1 a 0', 150],
    ['Biceps', 'Curl de bíceps Scott', 3, '8 a 12', '0 a 1', 120],
    ['Biceps', 'Curl martillo de pie unilateral', 2, '10 a 12', '0 a 1', 90],
  ]],
  ['Pecho - Hombro - Tríceps', [
    ['Pecho', 'Press inclinado con mancuernas', 3, '6 a 8', '2 a 0', 180],
    ['Pecho', 'Superior en palanca agarre abierto', 3, '8 a 10', '1 a 0', 180],
    ['Pecho', 'Contractora/Aperturas laterales', 3, '10 a 14', '0 a 1', 60],
    ['Hombro', 'Elevaciones laterales en palanca', 4, '8 a 12', '0 a 1', 90],
    ['Hombro', 'Contractora inversa', 2, '12 a 16', '0 a 1', 60],
    ['Triceps', 'Extensor de codo polea baja', 3, '8 a 10', '1 a 0', 150],
    ['Triceps', 'Press frances con mancuerna', 3, '10 a 12', '1 a 0', 90],
    ['Triceps', 'Extensor de codo polea alta tumbado', 2, '8 a 10', '1 a 0', 150],
  ]],
];

const seeds = new Map();
for (const d of prev.days) for (const e of d.exercises) if (e.seed) seeds.set(keyOf(e.name), e.seed);

const days = SPEC.map(([name, exs], di) => ({
  id: `n2d${di + 1}`, n: di + 1, name,
  exercises: exs.map(([muscle, exName, sets, repText, rir, restSec], ei) => {
    const m = repText.match(/^(\d+) a (\d+)$/);
    const h = seeds.get(keyOf(exName));
    return {
      id: `n2d${di + 1}e${ei + 1}`, muscle, name: exName, sets, repText,
      repMin: m ? +m[1] : 0, repMax: m ? +m[2] : null, failure: repText === 'fallo', rir, restSec,
      history: [],
      ...(h ? { seed: { ...h, from: `fin ${prev.short}` } } : {}),
    };
  }),
}));

const out = {
  generatedFrom: 'make-next-routine-2.mjs',
  queueOrder: 2,
  title: 'Rutina Josema/Ibon',
  short: 'Josema',
  weeks,
  days,
  changes: [
    '16 semanas: 2 mesociclos de 8 (semanas 1–7 y descarga, semanas 9–15 y descarga) con los mismos ejercicios.',
    'Inspirada en 16 vídeos Josema + Ibon. Actívala al terminar la Rutina Febrero 2027.',
    'Pecho: presses + contractora. Pierna: aislamientos antes del hack. Laterales sin press militar.',
    'RIR 2→0 en compuestos; reps 6–12 en básicos.',
  ],
  videoNotes: prev.videoNotes,
};

fs.writeFileSync(new URL('../src/data/next-routine-2.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('next-routine-2.json (cola 2) OK');