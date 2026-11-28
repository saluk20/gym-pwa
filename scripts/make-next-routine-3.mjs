// Rutina nueva 3: texto pegado (5 días de entreno; D3 y D7 son descanso en el plan escrito).
import fs from 'node:fs';
import { keyOf } from '../src/lib/exkey.js';
const prev2 = JSON.parse(fs.readFileSync(new URL('../src/data/next-routine-2.json', import.meta.url), 'utf8'));

const weeks = ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4', 'Descarga 1', 'Semana 5', 'Semana 6', 'Semana 7', 'Semana 8'];

const SPEC = [
  ['Torso · pecho inferior · espalda alta · brazos', [
    ['Pecho', 'Superior en palanca agarre abierto (énfasis declive)', 3, '6 a 10', '1 a 0', 240],
    ['Espalda', 'Remo en máquina agarre prono', 3, '6 a 10', '1 a 0', 240],
    ['Pecho', 'Aperturas con mancuernas', 2, '8 a 12', '1 a 0', 120],
    ['Hombro', 'Elevaciones laterales con mancuernas', 3, '8 a 12', '0 a 0', 90],
    ['Biceps', 'Curl bayesiano en polea unilateral', 3, '8 a 10', '0 a 0', 150],
    ['Triceps', 'Extensor de codo polea alta', 3, '6 a 10', '0 a 0', 150],
  ]],
  ['Pierna A · monoarticulares + cuádriceps', [
    ['Pierna', 'Aductores en maquina', 2, '8 a 12', '0 a 0', 90],
    ['Pierna', 'Extensor de cuadriceps', 3, '8 a 12', '0 a 0', 150],
    ['Pierna', 'Curl femoral', 3, '8 a 10', '0 a 0', 150],
    ['Pierna', 'Sentadilla Hack / Pendular', 3, '6 a 8', '2 a 0', 240],
    ['Pierna', 'Peso muerto rumano', 2, '6 a 8', '1 a 2', 180],
    ['Pierna', 'Gemelo en prensa', 4, '8 a 12', '0 a 0', 60],
  ]],
  ['Empuje · pecho superior · hombro 3D · tríceps', [
    ['Pecho', 'Press inclinado con mancuernas', 3, '6 a 10', '2 a 0', 240],
    ['Hombro', 'Elevaciones laterales en polea', 3, '8 a 12', '0 a 0', 90],
    ['Pecho', 'Cruces en polea con banco 90°', 3, '8 a 12', '0 a 0', 90],
    ['Triceps', 'Press frances con mancuerna', 3, '8 a 10', '0 a 1', 120],
    ['Triceps', 'Extensor de codo unilateral en polea', 2, '10 a 12', '0 a 0', 120],
  ]],
  ['Tirón · dorsal · espalda alta · bíceps', [
    ['Espalda', 'Jalón al pecho agarre neutro', 3, '6 a 10', '1 a 0', 180],
    ['Espalda', 'Jalón inclinado hacia atrás', 3, '8 a 10', '1 a 0', 180],
    ['Hombro', 'Pájaros en polea unilateral', 3, '10 a 12', '0 a 0', 90],
    ['Biceps', 'Curl con mancuernas de pie unilateral', 3, '6 a 10', '0 a 0', 150],
    ['Biceps', 'Curl predicador unilateral', 2, '8 a 10', '0 a 0', 120],
  ]],
  ['Pierna B · posterior · glúteo · extra lateral', [
    ['Hombro', 'Elevaciones laterales en palanca', 3, '8 a 12', '0 a 0', 90],
    ['Pierna', 'Curl femoral', 3, '8 a 10', '0 a 0', 150],
    ['Pierna', 'Prensa de pierna', 3, '6 a 10', '2 a 0', 240],
    ['Pierna', 'Zancadas caminando', 3, '8 a 10', '1 a 0', 180],
    ['Pierna', 'Extensor de cuadriceps', 2, '10 a 12', '0 a 0', 120],
    ['Pierna', 'Gemelo en prensa', 3, '8 a 12', '0 a 0', 60],
  ]],
];

const seeds = new Map();
for (const d of prev2.days) for (const e of d.exercises) {
  const h = e.seed;
  if (h) seeds.set(keyOf(e.name), h);
}

const days = SPEC.map(([name, exs], di) => ({
  id: `n3d${di + 1}`, n: di + 1, name,
  exercises: exs.map(([muscle, exName, sets, repText, rir, restSec], ei) => {
    const m = repText.match(/^(\d+) a (\d+)$/);
    const h = seeds.get(keyOf(exName));
    return {
      id: `n3d${di + 1}e${ei + 1}`, muscle, name: exName, sets, repText,
      repMin: m ? +m[1] : 0, repMax: m ? +m[2] : null, failure: repText === 'fallo', rir, restSec,
      history: [],
      ...(h ? { seed: { ...h, from: `fin ${prev2.short}` } } : {}),
    };
  }),
}));

const out = {
  generatedFrom: 'make-next-routine-3.mjs',
  queueOrder: 3,
  title: 'Rutina 2028 · texto 5 días',
  short: '2028',
  weeks,
  days,
  changes: [
    'Rutina nueva 3: tu plan de 5 días (los descansos D3/D7 del texto no son días en la app).',
    'Actívala al terminar la Rutina Josema/Ibon. Inicio estimado ~mediados 2028 si sigues el calendario.',
    'Incluye press convergente tipo declive (palanca), EMG pierna, laterales en 3 frecuencias, etc.',
    '9 semanas: 4 + descarga + 4. Sin abdomen.',
  ],
};

fs.writeFileSync(new URL('../src/data/next-routine-3.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('next-routine-3.json (cola 3) OK');