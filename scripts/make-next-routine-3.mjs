// Rutina nueva 3: texto pegado (5 días de entreno; D3 y D7 son descanso en el plan escrito).
import fs from 'node:fs';
import { keyOf } from '../src/lib/exkey.js';
const prev2 = JSON.parse(fs.readFileSync(new URL('../src/data/next-routine-2.json', import.meta.url), 'utf8'));

// 2 mesociclos de 8 semanas (texto: mantener la misma selección 4–6 meses). Cada «Descarga» ocupa una semana natural.
// Mesociclo: S1 calibración · S2–5 acumulación · S6–7 choque (Myo-Reps) · descarga.
const weeks = [
  'Semana 1', 'Semana 2', 'Semana 3', 'Semana 4', 'Semana 5', 'Semana 6', 'Semana 7', 'Descarga 1',
  'Semana 9', 'Semana 10', 'Semana 11', 'Semana 12', 'Semana 13', 'Semana 14', 'Semana 15', 'Descarga 2',
];
const MYO = 'Semanas 6–7 (y 14–15): cambia la última serie por 1 Myo-Rep hasta 30 reps.';

// [músculo, nombre, series (en rangos «2–3» se usa el máximo; con «− serie» bajas una), reps, RIR, descanso s, clave técnica]
const SPEC = [
  ['Torso · pecho inferior · espalda alta · brazos', [
    ['Pecho', 'Press declinado en máquina convergente', 3, '6 a 10', '1 a 0', 240, 'Base pesada de pecho. Sin parciales si pesa mucho en el estiramiento.'],
    ['Espalda', 'Remo en máquina agarre prono', 3, '6 a 10', '1 a 0', 240, 'Pecho apoyado. Tira desde las escápulas y al acabar la serie haz 4–6 retracciones escapulares puras (trapecio medio).'],
    ['Pecho', 'Aperturas con mancuernas', 2, '8 a 12', '1', 120, 'Plano o ligero declinado. Pausa de 1–2 s en el máximo estiramiento, sin chocar las mancuernas arriba.'],
    ['Hombro', 'Elevaciones laterales en palanca', 3, '8 a 12', '0 a 0', 90, `Fallo técnico. ${MYO}`],
    ['Biceps', 'Curl bayesiano en polea unilateral', 3, '8 a 10', '0 a 0', 150, 'Fallo técnico. Hombro en extensión para cargar en el estiramiento.'],
    ['Triceps', 'Extensor de codo polea alta', 3, '6 a 10', '0 a 0', 150, 'Fallo técnico. Pushdown pesado y estable.'],
  ]],
  ['Pierna A · monoarticulares + cuádriceps', [
    ['Pierna', 'Aductores en maquina', 2, '8 a 12', '0 a 0', 90, 'Fallo técnico. Monoarticular inicial para calentar la cadera.'],
    ['Pierna', 'Extensor de cuadriceps', 3, '8 a 12', '0 a 0', 150, 'Fallo técnico. Respaldo hacia atrás: mínima flexión de cadera para activar el recto femoral.'],
    ['Pierna', 'Curl femoral', 3, '8 a 10', '0 a 0', 150, 'Fallo técnico. Sentado o tumbado; el posterior antes de la Hack.'],
    ['Pierna', 'Sentadilla Hack / Pendular', 3, '6 a 8', '2 a 0', 240, 'Anchura cómoda para bajar profundo sin que las rodillas se desalineen.'],
    ['Pierna', 'Peso muerto rumano', 2, '6 a 8', '1 a 2', 180, 'Excéntrica controlada (isquios, glúteo y trapecio superior).'],
    ['Pierna', 'Gemelo en prensa', 4, '8 a 12', '0 a 0', 60, 'Fallo técnico. Pausa abajo, en el estiramiento.'],
  ]],
  ['Empuje · hombro lateral · pecho · tríceps', [
    ['Hombro', 'Elevaciones laterales con mancuerna en banco inclinado', 3, '8 a 12', '0 a 0', 90, 'Banco a 60–75°. Fallo + 2–3 parciales. Pausa de ¼ s abajo y sube al máximo para estandarizar.'],
    ['Pecho', 'Press plano o inclinado en máquina de discos (convergente)', 3, '6 a 10', '2 a 0', 240, `Que cargue fuerte en el estiramiento. ${MYO}`],
    ['Hombro', 'Elevaciones laterales cruzadas en polea', 3, '8 a 12', '0 a 0', 90, 'Fallo técnico. Pico de resistencia a mitad de recorrido / estiramiento.'],
    ['Pecho', 'Cruces ascendentes en polea (en banco)', 3, '8 a 12', '0 a 0', 90, 'Fallo técnico. Banco pegado a la polea, sin sacar pecho de más y llevando el bíceps hacia la oreja.'],
    ['Triceps', 'Press frances con mancuerna', 3, '8 a 10', '0 a 1', 120, 'Húmero fijo para aislar la extensión de codo.'],
    ['Triceps', 'Extensor de codo unilateral en polea', 2, '10 a 12', '0 a 0', 120, 'Fallo técnico. Control total para corregir asimetrías.'],
  ]],
  ['Tirón · dorsal · espalda alta · bíceps', [
    ['Espalda', 'Jalón al pecho', 3, '6 a 10', '1 a 0', 180, 'Énfasis dorsal, en máquina o polea. Retroversión pélvica, pies planos y codos a los bolsillos; al final 4–6 depresiones escapulares (trapecio inferior).'],
    ['Espalda', 'Jalón inclinado hacia atrás', 3, '8 a 10', '1 a 0', 180, 'Espalda alta: tira con las escápulas.'],
    ['Hombro', 'Pájaros en polea unilateral', 3, '10 a 12', '0 a 0', 90, 'Reverse fly. Fallo técnico. Gírate respecto a la polea para estirar al máximo el deltoides posterior.'],
    ['Biceps', 'Curl alterno con mancuernas', 3, '6 a 10', '0 a 0', 150, 'Fallo técnico. Ejercicio principal pesado de bíceps (o neutro apoyado).'],
    ['Biceps', 'Curl predicador unilateral', 2, '8 a 10', '0 a 0', 120, 'Fallo técnico. Predicador o araña; empieza siempre por el brazo más flojo.'],
  ]],
  ['Pierna B · posterior · glúteo · extra lateral', [
    ['Hombro', 'Elevaciones laterales en palanca', 3, '8 a 12', '0 a 0', 90, 'Fallo técnico. 3.ª frecuencia semanal para el deltoides lateral (polea o máquina).'],
    ['Pierna', 'Curl femoral', 3, '8 a 10', '0 a 0', 150, 'Fallo técnico. Sentado; monoarticular primero.'],
    ['Pierna', 'Prensa de pierna', 3, '6 a 10', '2 a 0', 240, 'Pies bajos, anchura natural y máxima flexión de rodilla.'],
    ['Pierna', 'Zancadas caminando', 3, '8 a 10', '1', 180, 'Reps por pierna. Gran estímulo en glúteo y cuádriceps.'],
    ['Pierna', 'Extensor de cuadriceps', 2, '10 a 12', '0 a 0', 120, 'Fallo técnico. Remate analítico.'],
    ['Pierna', 'Gemelo en prensa', 3, '8 a 12', '0 a 0', 60, 'Fallo técnico. Excéntrica controlada.'],
  ]],
];

const seeds = new Map();
for (const d of prev2.days) for (const e of d.exercises) {
  const h = e.seed;
  if (h) seeds.set(keyOf(e.name), h);
}

const days = SPEC.map(([name, exs], di) => ({
  id: `n3d${di + 1}`, n: di + 1, name,
  exercises: exs.map(([muscle, exName, sets, repText, rir, restSec, note], ei) => {
    const m = repText.match(/^(\d+) a (\d+)$/);
    const h = seeds.get(keyOf(exName));
    return {
      id: `n3d${di + 1}e${ei + 1}`, muscle, name: exName, sets, repText,
      repMin: m ? +m[1] : 0, repMax: m ? +m[2] : null, failure: repText === 'fallo', rir, restSec,
      history: [],
      note,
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
    'Rutina nueva 3: tu plan de 5 días actualizado (los descansos D3 y D7 del texto no son días en la app).',
    'Empuje renovado: laterales inclinados con mancuerna, press en máquina de discos, laterales cruzadas y cruces ascendentes en polea.',
    '2 mesociclos de 8 semanas (16 en total, mismos ejercicios): S1 calibración (RIR 2 en multiarticulares, 1 en analíticos, sin técnicas avanzadas) · S2–5 acumulación (sube kilos o reps cada semana) · S6–7 choque con Myo-Rep en la última serie del press y los laterales de máquina · descarga (la mitad de series, RIR 3–4, sin parciales ni Myo-Reps).',
    'Series en rango del texto (p. ej. 2–3): la app pone el máximo; con «− serie» bajas una.',
    'Cada ejercicio muestra su clave técnica debajo de las series.',
  ],
};

fs.writeFileSync(new URL('../src/data/next-routine-3.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('next-routine-3.json (cola 3) OK');