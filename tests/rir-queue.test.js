import test from 'node:test';
import assert from 'node:assert/strict';
import { rirForSet } from '../src/lib/rir.js';
import { queueAfter, schedule } from '../src/lib/program.js';
import next2 from '../src/data/next-routine-2.json' with { type: 'json' };
import next3 from '../src/data/next-routine-3.json' with { type: 'json' };
import { addDays, routineSpan } from '../src/lib/schedule.js';
import next from '../src/data/next-routine.json' with { type: 'json' };

test('RIR por serie: rango lineal 2→0 en 4 series', () => {
  const ex = { rir: '2 a 0', failure: false };
  assert.deepEqual([0, 1, 2, 3].map((i) => rirForSet(ex, i, 4)), [2, 1, 1, 0]);
});

test('cola de rutinas: next → next2 → next3', () => {
  assert.deepEqual(queueAfter('current').map((q) => q.id), ['next', 'next2', 'next3']);
  assert.equal(queueAfter('next2')[0].routine.title, next3.title);
});

test('fechas encadenadas: 16 semanas calendario (2 mesociclos con descarga) entre inicios', () => {
  const now = new Date('2026-11-12T12:00:00').getTime();
  const st = { settings: { weekIndex: 6 } };
  const sch = schedule(st, now);
  const span1 = routineSpan('2027-02-15', next.weeks);
  assert.equal(sch.queue.length, 3);
  assert.equal(sch.queue[0].start, '2027-02-15');
  assert.equal(sch.queue[0].end, span1.end);
  assert.deepEqual(sch.queue[0].deloadWeeks.map((w) => w.mon), ['2027-04-05', '2027-05-31']);
  assert.equal(sch.queue[1].start, span1.nextStart);
  assert.equal(sch.queue[1].start, addDays('2027-02-15', 16 * 7));
  assert.equal(sch.queue[2].start, addDays(sch.queue[1].start, next2.weeks.length * 7));
});

test('rutina 2 incluye RDL; rutina 3 tiene 5 días', () => {
  assert.ok(next2.days[1].exercises.some((e) => /rumano/i.test(e.name)));
  assert.equal(next3.days.length, 5);
});