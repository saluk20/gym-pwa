import { useEffect, useState } from 'react';
import { useStore, actions } from '../lib/store.js';
import { dayById, suggestionFor, weeks, stepOf, sessionSets, sessionVolume, isDeloadWeek } from '../lib/program.js';
import { KIND_LABEL } from '../lib/progression.js';
import { fmtNum, fmtClock, keepAwake, unlockAudio } from '../lib/feedback.js';
import RestTimer from '../components/RestTimer.jsx';
import { ChevronLeft, CheckIcon, PlusIcon, MinusIcon } from '../components/Icons.jsx';

const STEPS = [1, 1.25, 2, 2.5, 5];
// Fondo propio (bg-ink/10) para que el botón se distinga también sobre la fila gris.
const STEP_BTN = 'tap grid h-11 w-8 shrink-0 place-items-center rounded-full bg-ink/10 min-[360px]:w-10';

function RirStepper({ value, onChange }) {
  const v = value ?? 0;
  return (
    <div className="flex items-center" role="group" aria-label="RIR">
      <span className="mr-1.5 text-[11px] font-semibold uppercase text-muted">RIR</span>
      <button type="button" onClick={() => onChange(Math.max(0, v - 1))} aria-label="Menos RIR" className={STEP_BTN}><MinusIcon size={18} /></button>
      <span className="w-7 text-center text-[20px] font-semibold tabular-nums">{v}</span>
      <button type="button" onClick={() => onChange(Math.min(5, v + 1))} aria-label="Más RIR" className={STEP_BTN}><PlusIcon size={18} /></button>
    </div>
  );
}

function CheckButton({ done, onClick, label }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={done} aria-label={label}
      className={`tap grid h-11 w-14 shrink-0 place-items-center rounded-pill min-[360px]:w-[72px] ${done ? 'bg-brand text-onbrand' : 'border-2 border-brand/40 text-brand'}`}>
      <CheckIcon size={22} />
    </button>
  );
}

/** − valor + ; el valor también se puede teclear. */
function Stepper({ value, step, onChange, label }) {
  const [txt, setTxt] = useState(null);
  const commit = () => {
    const n = parseFloat(String(txt).replace(',', '.'));
    if (Number.isFinite(n) && n >= 0) onChange(Math.round(n * 100) / 100);
    setTxt(null);
  };
  const bump = (d) => onChange(Math.max(0, Math.round((value + d) * 100) / 100));
  return (
    <div className="flex min-w-0 items-center" role="group" aria-label={label}>
      <button onClick={() => bump(-step)} aria-label={`${label} menos`} className={STEP_BTN}><MinusIcon size={18} /></button>
      <input
        inputMode="decimal" aria-label={label}
        value={txt ?? fmtNum(value)}
        onFocus={(e) => (setTxt(fmtNum(value)), e.target.select())}
        onChange={(e) => setTxt(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
        size={1}
        className="w-full min-w-0 flex-1 bg-transparent text-center text-[18px] min-[360px]:text-[20px] font-semibold tabular-nums"
      />
      <button onClick={() => bump(step)} aria-label={`${label} más`} className={STEP_BTN}><PlusIcon size={18} /></button>
    </div>
  );
}

function ExerciseCard({ ex, day, session, state, onSetDone }) {
  const rows = session.sets[ex.id];
  const step = stepOf(ex, state.settings);
  const sug = suggestionFor(ex, day, { ...state, sessions: state.sessions.filter((s) => s.id !== session.id) });
  const doneN = rows.filter((r) => r.done).length;
  const cycleStep = () => actions.setStep(ex.id, STEPS[(STEPS.indexOf(step) + 1) % STEPS.length] ?? 2.5);

  return (
    <section className="card p-3" aria-label={ex.name}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] text-muted">{ex.muscle}</p>
          <h3 className="text-[17px] leading-snug">{ex.name}</h3>
        </div>
        <span className="shrink-0 rounded-pill bg-card2 px-3 py-1 text-[12px] font-semibold tabular-nums">{doneN}/{rows.length}</span>
      </div>
      <p className="mt-1 text-[13px] text-muted">
        {ex.sets} × {ex.repText}{ex.rir ? ` · RIR ${ex.rir}` : ''} · descanso {fmtClock(ex.restSec ?? 0)}
      </p>
      {ex.note && <p className="mt-1 text-[12px] leading-snug text-muted">{ex.note}</p>}
      <p className="mt-2 text-[13px]">
        <span className={`rounded-pill px-2.5 py-1 font-semibold ${sug.kind === 'weight' ? 'bg-brand text-onbrand' : 'bg-card2 text-brand'}`}>{KIND_LABEL[sug.kind]}</span>
        {sug.last && (
          <span className="ml-2 text-muted">
            Última: {fmtNum(sug.last.weight)} kg × {sug.last.minReps}{sug.last.source === 'xls' ? ' (Excel)' : sug.last.source === 'prev' ? ' (rutina anterior)' : ''}
          </span>
        )}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 px-2 text-center text-[11px] font-semibold uppercase text-muted" aria-hidden="true">
        <span>Peso (kg)</span><span>Reps</span>
      </div>

      {session.warm?.[ex.id] && (
        <ol className="mt-1.5 space-y-2" aria-label="Calentamiento y aproximación">
          {session.warm[ex.id].map((r, i) => (
            <li key={i} className={`rounded-[20px] border border-dashed border-brand/40 p-2 ${r.done ? 'bg-brand/10' : ''}`}>
              <div className="grid grid-cols-2 gap-2">
                <Stepper label="Peso" value={r.w} step={step} onChange={(w) => actions.updateWarm(session.id, ex.id, i, { w })} />
                <Stepper label="Repeticiones" value={r.r} step={1} onChange={(v) => actions.updateWarm(session.id, ex.id, i, { r: v })} />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="pl-1 text-[12px] font-semibold text-brand">{r.kind === 'cal' ? 'Calent.' : 'Aprox.'} <span className="text-muted">· {fmtClock(r.restSec)}</span></span>
                <CheckButton done={r.done} label={r.done ? 'Desmarcar' : 'Completar calentamiento'}
                  onClick={() => { unlockAudio(); actions.toggleWarm(session.id, ex.id, i, ex.name); }} />
              </div>
            </li>
          ))}
        </ol>
      )}
      <ol className="mt-2 space-y-2">
        {rows.map((r, i) => (
          <li key={i} className={`rounded-[20px] p-2 transition-colors ${r.done ? 'bg-brand/10' : 'bg-card2'}`}>
            <div className="grid grid-cols-2 gap-2">
              <Stepper label="Peso" value={r.w} step={step} onChange={(w) => actions.updateSet(session.id, ex.id, i, { w })} />
              <Stepper label="Repeticiones" value={r.r} step={1} onChange={(v) => actions.updateSet(session.id, ex.id, i, { r: v })} />
            </div>
            <div className="mt-2 flex items-center justify-between gap-1">
              <span className="w-6 text-center text-[13px] font-semibold text-muted" aria-label={`Serie ${i + 1}`}>{i + 1}</span>
              <RirStepper value={r.rir} onChange={(rir) => actions.updateSet(session.id, ex.id, i, { rir })} />
              <CheckButton done={r.done} label={r.done ? 'Desmarcar serie' : 'Completar serie'} onClick={() => onSetDone(ex, i)} />
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-3 flex items-center justify-between text-[13px]">
        <div className="flex gap-2">
          <button onClick={() => actions.addSet(session.id, ex.id)} className="tap rounded-pill bg-card2 px-3 py-2 font-semibold">+ serie</button>
          {rows.length > 1 && <button onClick={() => actions.removeSet(session.id, ex.id)} className="tap rounded-pill bg-card2 px-3 py-2 font-semibold">− serie</button>}
        </div>
        <button onClick={cycleStep} className="tap rounded-pill bg-card2 px-3 py-2 font-semibold" aria-label="Cambiar salto de peso">salto {fmtNum(step)} kg</button>
      </div>
    </section>
  );
}

export default function Workout({ dayId, onClose }) {
  const state = useStore();
  const day = dayById(dayId);
  const [sid, setSid] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => { setSid(actions.startSession(dayId)); }, [dayId]);
  useEffect(() => {
    keepAwake(true);
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => (keepAwake(false), clearInterval(t));
  }, []);

  const session = state.sessions.find((s) => s.id === sid);
  if (!session) return null;

  const onSetDone = (ex, i) => {
    unlockAudio();
    const cur = session.sets[ex.id][i];
    const remaining = Object.values(session.sets).flat().filter((x) => !x.done).length;
    const becomesDone = !cur.done;
    const rest = becomesDone && remaining === 1 ? 0 : ex.restSec; // última serie del día: sin descanso
    actions.toggleSet(session.id, ex.id, i, rest, ex.name);
    if (becomesDone) // el peso elegido se arrastra a las series pendientes del ejercicio
      session.sets[ex.id].forEach((x, k) => { if (k > i && !x.done && x.w !== cur.w) actions.updateSet(session.id, ex.id, k, { w: cur.w }); });
  };

  const wi = session.weekIndex;
  const nDone = sessionSets(session);
  const total = Object.values(session.sets).flat().length;
  const finish = () => { actions.finishSession(session.id); onClose(); };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-canvas">
      <div className="mx-auto max-w-[430px] px-4 pt-safe" style={{ paddingBottom: 'calc(150px + env(safe-area-inset-bottom))' }}>
        <header className="sticky top-0 z-10 -mx-4 flex items-center justify-between bg-canvas/95 px-4 pb-3 pt-2 backdrop-blur">
          <button onClick={onClose} className="btn-round" aria-label="Volver"><ChevronLeft /></button>
          <div className="text-center">
            <p className="text-[12px] text-muted">{weeks[wi]}{isDeloadWeek(wi) ? ' · descarga' : ''} · {fmtClock(Math.floor((now - session.startedAt) / 1000))}</p>
            <p className="text-[15px] font-semibold">Día {day.n} · {nDone}/{total} series</p>
          </div>
          <button onClick={() => setConfirm(true)} className="tap h-11 rounded-pill bg-ink px-4 text-[14px] font-semibold text-canvas">Terminar</button>
        </header>

        <div className="mt-2 space-y-4">
          {day.exercises.map((ex) => (
            <ExerciseCard key={ex.id} ex={ex} day={day} session={session} state={state} onSetDone={onSetDone} />
          ))}
        </div>
      </div>

      <RestTimer bottom={16} />

      {confirm && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/30 p-4" onClick={() => setConfirm(false)}>
          <div className="card w-full max-w-[400px] p-5" onClick={(e) => e.stopPropagation()} style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
            <h2 className="text-[20px]">Terminar entreno</h2>
            <p className="mt-1 text-[14px] text-muted">{nDone} series · {fmtNum(Math.round(sessionVolume(session)))} kg de volumen. Solo cuentan las series marcadas ✓.</p>
            <button onClick={finish} className="tap mt-4 h-12 w-full rounded-pill bg-brand text-[16px] font-semibold text-onbrand">{nDone ? 'Guardar' : 'Salir sin guardar'}</button>
            <button onClick={() => setConfirm(false)} className="tap mt-2 h-12 w-full rounded-pill bg-card2 text-[16px] font-semibold">Seguir entrenando</button>
            {nDone > 0 && (
              <button onClick={() => { actions.discardSession(session.id); onClose(); }} className="tap mt-2 h-12 w-full text-[14px] font-semibold text-danger">Descartar entreno</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
