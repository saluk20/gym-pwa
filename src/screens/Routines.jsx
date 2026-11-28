import { useState } from 'react';
import { useStore, actions } from '../lib/store.js';
import { days, cursorOf, weeks, suggestionFor, ACTIVE_ID, NEXT, NEXT_ID, routineFinished, lastWeekIndex, schedule, queueAfter, routineOf } from '../lib/program.js';
import { fmtLong, fmtShort } from '../lib/schedule.js';
import old from '../data/old-routines.json';
import { KIND_LABEL } from '../lib/progression.js';
import { fmtNum } from '../lib/feedback.js';
import Thumb from '../components/Thumb.jsx';
import { PlayIcon } from '../components/Icons.jsx';

const restTxt = (s) => (s == null ? '[revisar]' : s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min` : `${s / 60} min`);

function OldRoutine({ r, onBack }) {
  const [di, setDi] = useState(0);
  const day = r.days[di];
  return (
    <div className="px-5 pt-safe pb-nav">
      <button onClick={onBack} className="tap mt-4 text-[14px] font-semibold text-brand">← Rutinas</button>
      <h1 className="mt-2 text-[24px] leading-tight">{r.title}</h1>
      <p className="text-[13px] text-muted">Archivo de solo lectura · {r.days.length} días</p>
      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        {r.days.map((d, i) => (
          <button key={i} onClick={() => setDi(i)} className={`tap shrink-0 rounded-pill px-4 py-2 text-[14px] font-semibold ${di === i ? 'bg-brand text-onbrand' : 'bg-card text-muted shadow-card'}`}>Día {i + 1}</button>
        ))}
      </div>
      <p className="mt-4 text-[17px] font-semibold">{day.name}</p>
      <ul className="mt-3 space-y-3">
        {day.exercises.map((e, i) => (
          <li key={i} className="card p-4">
            <p className="text-[12px] text-muted">{e.muscle}</p>
            <p className="text-[16px] font-semibold">{e.name}</p>
            <p className="mt-1 text-[13px] text-muted">{e.sets ?? '[revisar]'} × {e.reps || '[revisar]'}{e.rir && e.rir !== '-' ? ` · RIR ${e.rir}` : ''} · descanso {restTxt(e.restSec)}</p>
            {e.log.length > 0 && <p className="mt-2 text-[12px] text-muted">{e.log.map((l) => `${l.w}: ${l.weight ?? '?'}×${l.reps ?? '?'}`).join(' · ')}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function QueuedRoutine({ routineId, onBack }) {
  const st = useStore();
  const [di, setDi] = useState(0);
  const meta = queueAfter().find((q) => q.id === routineId) ?? (routineId === NEXT_ID ? { id: NEXT_ID, routine: NEXT } : null);
  if (!meta) return null;
  const { id, routine: rt } = meta;
  const day = rt.days[di];
  const ready = routineFinished(st) && id === NEXT_ID;
  const slot = schedule(st).queue.find((q) => q.id === id);
  const start = slot?.start ?? schedule(st).nextStart ?? '';
  const deloadWeeks = (slot?.weeks ?? schedule(st).next).filter((w) => w.deload);
  const vol = {};
  for (const d of rt.days) for (const e of d.exercises) vol[e.muscle] = (vol[e.muscle] ?? 0) + e.sets;
  return (
    <div className="px-5 pt-safe pb-nav">
      <button onClick={onBack} className="tap mt-4 text-[14px] font-semibold text-brand">← Rutinas</button>
      <h1 className="mt-2 text-[24px] leading-tight">{rt.title}</h1>
      <p className="text-[13px] capitalize text-muted">
        {slot ? `${fmtLong(slot.start)} → ${fmtLong(slot.end)}` : `Empieza ${fmtLong(start)}`}
        {' · '}{slot?.calendarWeeks ?? rt.weeks.length} sem. calendario (incl. descarga
        {(slot?.deloadWeeks ?? deloadWeeks).map((w) => ` ${fmtShort(w.mon)}–${fmtShort(w.sun)}`).join(', ') || ' —'})
      </p>

      <section className="card mt-4 p-4">
        <h2 className="text-[15px]">Resumen</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] text-muted">{(rt.changes ?? []).map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="mt-3 text-[12px] text-muted">Series por semana: {Object.entries(vol).map(([m, n]) => `${m} ${n}`).join(' · ')}. Pautas generales, no consejo médico ni deportivo.</p>
      </section>

      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        {rt.days.map((d) => (
          <button key={d.id} onClick={() => setDi(d.n - 1)} className={`tap shrink-0 rounded-pill px-4 py-2 text-[14px] font-semibold ${di === d.n - 1 ? 'bg-brand text-onbrand' : 'bg-card text-muted shadow-card'}`}>Día {d.n}</button>
        ))}
      </div>
      <p className="mt-4 text-[17px] font-semibold">{day.name}</p>
      <ul className="mt-3 space-y-3">
        {day.exercises.map((e) => (
          <li key={e.id} className="card p-4">
            <p className="text-[12px] text-muted">{e.muscle}</p>
            <p className="text-[16px] font-semibold">{e.name}</p>
            <p className="mt-1 text-[13px] text-muted">{e.sets} × {e.repText}{e.rir ? ` · RIR ${e.rir}` : ''} · descanso {restTxt(e.restSec)}</p>
            <p className="mt-1 text-[12px] text-muted">{e.seed ? `Peso de partida: ${fmtNum(e.seed.weight)} kg × ${e.seed.reps} (${e.seed.from})` : 'Primera vez · eliges el peso'}</p>
          </li>
        ))}
      </ul>

      <div className="card mt-6 p-4">
        {ready ? (
          <button onClick={() => confirm(`¿Activar «${rt.title}»? Empiezas en la Semana 1.`) && actions.activateRoutine(id)} className="tap h-12 w-full rounded-pill bg-brand text-[16px] font-semibold text-onbrand">Activar {rt.title}</button>
        ) : (
          <p className="text-[14px] text-muted">
            {id === NEXT_ID ? `Se podrá activar cuando termines la rutina activa (última semana: ${weeks[lastWeekIndex]}).` : 'Primero termina la rutina anterior de la cola y actívala desde aquí.'}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Routines({ openWorkout }) {
  const [oldId, setOldId] = useState(null);
  const sel0 = old.routines.find((r) => r.id === oldId);
  if (oldId === 'next' || oldId === 'next2' || oldId === 'next3') return <QueuedRoutine routineId={oldId} onBack={() => setOldId(null)} />;
  if (sel0) return <OldRoutine r={sel0} onBack={() => setOldId(null)} />;
  return <Active openWorkout={openWorkout} onOld={setOldId} />;
}

function Active({ openWorkout, onOld }) {
  const st = useStore();
  const [sel, setSel] = useState(days[0].id);
  const day = days.find((d) => d.id === sel);
  return (
    <div className="px-5 pt-safe pb-nav">
      <h1 className="mt-4 text-[28px]">Rutinas</h1>
      <p className="text-[13px] text-muted">Activa · {routineOf(ACTIVE_ID).title}</p>
      {routineFinished(st) && NEXT_ID && <p className="mt-2 rounded-card bg-brand/15 p-3 text-[14px] font-semibold text-brand">Terminaste la rutina. Activa la siguiente abajo.</p>}
      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        {days.map((d) => (
          <button key={d.id} onClick={() => setSel(d.id)}
            className={`tap shrink-0 rounded-pill px-4 py-2 text-[14px] font-semibold ${sel === d.id ? 'bg-brand text-onbrand' : 'bg-card text-muted shadow-card'}`}>
            Día {d.n}
          </button>
        ))}
      </div>

      <div className="card mt-4 flex items-center gap-4 p-4">
        <Thumb title={day.name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] font-semibold">{day.name}</p>
          <p className="text-[13px] text-muted">Próxima: {weeks[cursorOf(day, st)]}</p>
        </div>
        <button onClick={() => openWorkout(day.id)} className="tap grid h-12 w-12 place-items-center rounded-full bg-brand text-onbrand" aria-label="Empezar entreno"><PlayIcon /></button>
      </div>

      <ul className="mt-4 space-y-3">
        {day.exercises.map((ex) => {
          const s = suggestionFor(ex, day, st);
          return (
            <li key={ex.id} className="card p-4">
              <p className="text-[12px] text-muted">{ex.muscle}</p>
              <p className="text-[16px] font-semibold">{ex.name}</p>
              <p className="mt-1 text-[13px] text-muted">
                {ex.sets} × {ex.repText}{ex.rir ? ` · RIR ${ex.rir}` : ''} · descanso {fmtNum(Math.round(((ex.restSec ?? 0) / 60) * 10) / 10)} min
              </p>
              <p className="mt-2 text-[13px]">
                <span className="rounded-pill bg-card2 px-2.5 py-1 font-semibold text-brand">{KIND_LABEL[s.kind]}</span>{' '}
                {s.kind !== 'new' && <span className="font-semibold">{fmtNum(s.weight)} kg × {s.reps}</span>}
              </p>
            </li>
          );
        })}
      </ul>

      {schedule(st).queue.length > 0 && (
        <>
          <h2 className="mt-8 text-[20px]">En cola</h2>
          <p className="text-[13px] text-muted">1) Febrero 2027 · 2) Josema/Ibon · 3) Texto 2028</p>
          <ul className="mt-3 space-y-3">
            {schedule(st).queue.map((q, i) => (
              <li key={q.id}>
                <button onClick={() => onOld(q.id)} className="tap card flex w-full items-center justify-between p-4 text-left">
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-semibold">{i + 1}. {q.title}</p>
                    <p className="text-[13px] capitalize text-muted">{fmtLong(q.start)} → {fmtLong(q.end)}</p>
                    <p className="text-[12px] text-muted">{q.calendarWeeks} sem. (incl. descarga {q.deloadWeeks.map((d) => `${fmtShort(d.mon)}`).join(', ')})</p>
                  </div>
                  <span className="text-muted">›</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-8 text-[20px]">Antiguas</h2>
      <p className="text-[13px] text-muted">Importadas de tu Excel. Sus pesos ya cuentan en Progreso.</p>
      <ul className="mt-3 space-y-3">
        {old.routines.map((r) => (
          <li key={r.id}>
            <button onClick={() => onOld(r.id)} className="tap card flex w-full items-center justify-between p-4 text-left">
              <div className="min-w-0">
                <p className="truncate text-[16px] font-semibold">{r.title}</p>
                <p className="text-[13px] text-muted">{r.days.length} días · {r.days.reduce((a, d) => a + d.exercises.length, 0)} ejercicios</p>
              </div>
              <span className="text-muted">›</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
