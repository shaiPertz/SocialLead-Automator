import { useState, useRef, useEffect } from "react";
import { earliestValidDate } from "../../lib/schedule.js";

const MONTHS_HE = [
  "ינואר","פברואר","מרץ","אפריל","מאי","יוני",
  "יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר",
];
const DAYS_HE = ["א׳","ב׳","ג׳","ד׳","ה׳","ו׳","ש׳"]; // Sun→Sat

function pad(n) {
  return String(n).padStart(2, "0");
}

function ChevronUp() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}
function ChevronDown() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function TimeSpinner({ value, min, max, step = 1, onChange }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        type="button"
        onClick={() => {
          const next = Math.floor(value / step) * step + step; // snap up to the step grid
          onChange(next > max ? min : next);
        }}
        className="flex h-7 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-white/10 hover:text-slate-200"
      >
        <ChevronUp />
      </button>
      <input
        type="number"
        min={min}
        max={max}
        value={pad(value)}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isNaN(n)) return;
          const snapped = Math.round(n / step) * step; // typed values snap to the grid too
          onChange(Math.max(min, Math.min(max, snapped)));
        }}
        className="w-12 rounded-lg border border-white/10 bg-white/5 py-2 text-center text-sm font-semibold text-slate-100 outline-none focus:border-indigo-brand/60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => {
          const prev = Math.ceil(value / step) * step - step; // snap down to the step grid
          onChange(prev < min ? max : prev);
        }}
        className="flex h-7 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-white/10 hover:text-slate-200"
      >
        <ChevronDown />
      </button>
    </div>
  );
}

export default function DateTimePicker({ value, onChange }) {
  // value is a UTC ISO string or null.
  // All display/logic uses LOCAL time via Date methods.
  const selected = value ? new Date(value) : null;

  const base = selected ?? new Date();
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(base.getFullYear());
  const [viewMonth, setViewMonth] = useState(base.getMonth());
  const [hours, setHours] = useState(base.getHours());
  const [minutes, setMinutes] = useState(base.getMinutes());

  const ref = useRef(null);

  // Sync spinners when parent updates value
  useEffect(() => {
    if (selected) {
      setHours(selected.getHours());
      setMinutes(selected.getMinutes());
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handle(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  // Build a datetime, clamping anything in the past up to the earliest valid
  // slot, then sync the view + spinners so the UI reflects what was committed.
  function commit(y, mo, day, h, m) {
    let d = new Date(y, mo, day, h, m, 0, 0);
    const min = earliestValidDate();
    if (d.getTime() < min.getTime()) d = min;
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setHours(d.getHours());
    setMinutes(d.getMinutes());
    onChange(d.toISOString());
  }

  function selectDay(day) {
    commit(viewYear, viewMonth, day, hours, minutes);
  }

  function handleHours(h) {
    const d = selected ?? new Date();
    commit(d.getFullYear(), d.getMonth(), d.getDate(), h, minutes);
  }
  function handleMinutes(m) {
    const d = selected ?? new Date();
    commit(d.getFullYear(), d.getMonth(), d.getDate(), hours, m);
  }

  // Jump to the soonest schedulable slot (next clean 5-minute mark).
  function goToNow() {
    const n = earliestValidDate();
    setViewYear(n.getFullYear());
    setViewMonth(n.getMonth());
    setHours(n.getHours());
    setMinutes(n.getMinutes());
    onChange(n.toISOString());
    setOpen(false);
  }

  const firstDow = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const today = new Date();
  const todayMid = new Date(today);
  todayMid.setHours(0, 0, 0, 0);
  // Can't navigate to months entirely in the past.
  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const displayLabel = selected
    ? `${pad(selected.getDate())}/${pad(selected.getMonth() + 1)}/${selected.getFullYear()}  ${pad(selected.getHours())}:${pad(selected.getMinutes())}`
    : "בחר תאריך ושעה";

  return (
    <div ref={ref} className="relative inline-block">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        dir="ltr"
        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 transition-all hover:border-indigo-brand/40 hover:bg-white/[0.08] focus:outline-none"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-indigo-400">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span className="font-mono tracking-wide">{displayLabel}</span>
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          className={`shrink-0 text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown panel — centered modal on phones, anchored dropdown on sm+ */}
      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm sm:hidden"
            onMouseDown={() => setOpen(false)}
          />
        <div className="fixed left-1/2 top-1/2 z-50 w-[min(20rem,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/[0.12] bg-[#0d0d14] p-4 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl animate-fade-in sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[272px] sm:translate-x-0 sm:translate-y-0">

          {/* Month navigation */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              disabled={!canGoPrev}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="text-[13px] font-semibold text-slate-200">
              {MONTHS_HE[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {/* Day-of-week headers */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {DAYS_HE.map((d) => (
              <div key={d} className="py-1 text-[11px] font-medium text-slate-600">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-y-0.5">
            {Array.from({ length: firstDow }, (_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const isSel = selected && day === selected.getDate() && viewMonth === selected.getMonth() && viewYear === selected.getFullYear();
              const isToday = day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
              const isPast = new Date(viewYear, viewMonth, day) < todayMid;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={isPast}
                  onClick={() => selectDay(day)}
                  className={[
                    "mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-medium transition-all",
                    isPast
                      ? "cursor-not-allowed text-slate-700"
                      : isSel
                        ? "bg-indigo-500 text-white shadow-[0_0_16px_rgba(99,102,241,0.55)]"
                        : isToday
                          ? "border border-indigo-500/60 text-indigo-300 hover:bg-indigo-500/15"
                          : "text-slate-400 hover:bg-white/10 hover:text-slate-100",
                  ].join(" ")}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="my-3 h-px bg-white/[0.07]" />

          {/* Time spinners */}
          <div className="flex items-center justify-center gap-3" dir="ltr">
            <TimeSpinner value={hours} min={0} max={23} onChange={handleHours} />
            <span className="mb-0.5 text-xl font-bold text-slate-500">:</span>
            <TimeSpinner value={minutes} min={0} max={55} step={5} onChange={handleMinutes} />
          </div>

          {/* Footer actions */}
          <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3">
            <button
              type="button"
              onClick={() => { onChange(null); setOpen(false); }}
              className="rounded-lg px-3 py-1.5 text-xs text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-300"
            >
              נקה
            </button>
            <button
              type="button"
              onClick={goToNow}
              className="rounded-lg px-3 py-1.5 text-xs text-indigo-400 transition-colors hover:bg-indigo-500/10 hover:text-indigo-300"
            >
              עכשיו
            </button>
          </div>
        </div>
        </>
      )}
    </div>
  );
}
