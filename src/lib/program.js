// Estado derivado del programa: semana actual por día, siguiente día, métricas semanales.
import currentRoutine from '../data/routine.json' with { type: 'json' };
import nextRoutine from '../data/next-routine.json' with { type: 'json' };
import nextRoutine2 from '../data/next-routine-2.json' with { type: 'json' };
import nextRoutine3 from '../data/next-routine-3.json' with { type: 'json' };
import { lastPerformance, suggest, DEFAULT_STEP } from './progression.js';
import { keyOf } from './exkey.js';
import { currentMonday, nextStartIso, routineWeeks, addDays } from './schedule.js';

export const ROUTINE_IDS = ['current', 'next', 'next2', 'next3'];
const ROUTINES = { current: currentRoutine, next: nextRoutine, next2: nextRoutine2, next3: nextRoutine3 };

/** Rutina activa: la elige el ajuste `activeRoutine` (se lee al cargar; al cambiarla la app se recarga). */
const stored = (() => { try { return JSON.parse(globalThis.localStorage?.getItem('gym-pwa:v1'))?.settings?.activeRoutine; } catch { return null; } })();
export const ACTIVE_ID = ROUTINE_IDS.includes(stored) ? stored : 'current';

export const routineOf = (id) => ROUTINES[id] ?? currentRoutine;
export const routineIdOfEx = (exId) => {
  if (exId.startsWith('n3')) return 'next3';
  if (exId.startsWith('n2')) return 'next2';
  if (exId.startsWith('n')) return 'next';
  return 'current';
};

/** Rutinas pendientes tras la activa (orden: nueva 1 → Josema → texto 2028). */
export function queueAfter(activeId = ACTIVE_ID) {
  const i = ROUTINE_IDS.indexOf(activeId);
  if (i < 0) return [];
  return ROUTINE_IDS.slice(i + 1).map((id) => ({ id, routine: ROUTINES[id] }));
}

const routine = routineOf(ACTIVE_ID);
export const { days, weeks } = routine;
for (const d of days) for (const e of d.exercises) e.key = keyOf(e.name);

const nextMeta = queueAfter()[0] ?? null;
export const NEXT_ID = nextMeta?.id ?? null;
export const NEXT = nextMeta?.routine ?? null;

export const CURRENT = currentRoutine;
export const dayById = (id) => days.find((d) => d.id === id);
export const exById = (id) => days.flatMap((d) => d.exercises).find((e) => e.id === id);
const LAST_WEEK = weeks.length - 1;

export const DEFAULT_WEEK = 5; // "Semana 5" (índice en weeks)

/** Semana global del ciclo: la misma para todos los días (nunca se arranca desde un hueco). */
export const currentWeek = (state) => Math.min(LAST_WEEK, Math.max(0, state.settings.weekIndex ?? DEFAULT_WEEK));
export const cursorOf = (_day, state) => currentWeek(state);
export const isDeloadWeek = (wi) => /^Descarga/i.test(weeks[wi] ?? '');

/** Un día está hecho en la semana wi si hay sesión terminada de esa semana o dato del Excel de esa semana. */
export function dayDone(day, state, wi = currentWeek(state)) {
  return (
    state.sessions.some((s) => s.dayId === day.id && s.finishedAt && s.weekIndex === wi) ||
    day.exercises.some((e) => e.history.some((h) => h.w === wi))
  );
}
/** Día siguiente = primero del orden del programa que no está hecho en la semana actual. */
export const nextDay = (state) => days.find((d) => !dayDone(d, state)) ?? days[0];
/** Si todos los días están hechos en la semana actual, pasa a la siguiente. */
export const weekComplete = (state) => days.every((d) => dayDone(d, state));
export const lastWeekIndex = LAST_WEEK;
/** La rutina activa terminó: última semana alcanzada y todos sus días hechos. */
export const routineFinished = (state) => weekComplete(state) && currentWeek(state) >= LAST_WEEK;

export const stepOf = (ex, settings) => settings.steps?.[ex.id] ?? DEFAULT_STEP;

const norm = (m) => String(m).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const WARMUP_MUSCLES = ['espalda', 'pecho', 'trapecio', 'hombro', 'biceps', 'triceps', 'abdomen', 'pierna'];
/** Calentamiento (2 × 90 s) + aproximación (1 × 180 s) antes del 1.er ejercicio de cada grupo del día. Pesos: % del peso de trabajo, editables. */
export function warmupRows(day, ex, workW, step) {
  const m = norm(ex.muscle);
  if (!WARMUP_MUSCLES.includes(m)) return null;
  if (day.exercises.find((e) => norm(e.muscle) === m)?.id !== ex.id) return null;
  const rw = (p) => (workW > 0 ? Math.max(step, Math.round((workW * p) / step) * step) : 0);
  return [
    { kind: 'cal', w: rw(0.4), r: 12, restSec: 90, done: false },
    { kind: 'cal', w: rw(0.6), r: 8, restSec: 90, done: false },
    { kind: 'apr', w: rw(0.8), r: 4, restSec: 180, done: false },
  ];
}

export function suggestionFor(ex, day, state) {
  const { sessions, settings } = state;
  const last = lastPerformance(ex, sessions);
  const wi = cursorOf(day, state);
  return {
    last,
    ...suggest(ex, last, { step: stepOf(ex, settings), deload: settings.deload, isDeload: isDeloadWeek(wi) }),
  };
}

export const setScore = (s) => (s.done ? (s.w || 0) * (s.r || 0) : 0);
export const sessionVolume = (s) =>
  Object.values(s.sets).reduce((a, arr) => a + arr.reduce((b, x) => b + setScore(x), 0), 0);
export const sessionSets = (s) =>
  Object.values(s.sets).reduce((a, arr) => a + arr.filter((x) => x.done).length, 0);

export const plannedSets = (day) => day.exercises.reduce((a, e) => a + e.sets, 0);
export const estMinutes = (day) =>
  Math.round(day.exercises.reduce((a, e) => a + e.sets * ((e.restSec || 90) + 40), 0) / 60);

const startOfWeek = (t) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
};

export function weekStats(sessions, now = Date.now()) {
  const w0 = startOfWeek(now);
  const prev0 = w0 - 7 * 864e5;
  const fin = sessions.filter((s) => s.finishedAt && !s.skipped);
  const cur = fin.filter((s) => s.finishedAt >= w0);
  const prev = fin.filter((s) => s.finishedAt >= prev0 && s.finishedAt < w0);
  const sum = (arr, f) => arr.reduce((a, s) => a + f(s), 0);
  return {
    daysDone: new Set(cur.map((s) => s.dayId)).size,
    sets: sum(cur, sessionSets),
    volume: sum(cur, sessionVolume),
    prevVolume: sum(prev, sessionVolume),
    minutes: Math.round(sum(cur, (s) => (s.finishedAt - s.startedAt) / 6e4)),
  };
}

/** Fechas del programa: semanas activas y cola de rutinas con inicios encadenados. */
export function schedule(state, now = Date.now()) {
  const wi = currentWeek(state);
  const mine = routineWeeks(weeks, addDays(currentMonday(state.settings, wi, now), -7 * wi));
  const pending = queueAfter();
  if (!pending.length) return { mine, nextStart: null, next: [], queue: [] };
  let cursor = nextStartIso(state.settings, wi, LAST_WEEK, now);
  const queue = pending.map(({ id, routine: rt }) => {
    const entry = { id, title: rt.title, start: cursor, weeks: routineWeeks(rt.weeks, cursor) };
    cursor = addDays(cursor, 7 * rt.weeks.length);
    return entry;
  });
  return { mine, nextStart: queue[0].start, next: queue[0].weeks, queue };
}