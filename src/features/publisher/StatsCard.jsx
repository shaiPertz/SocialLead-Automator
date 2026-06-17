// Static mock — part of the showcase design, not wired to a backend.
export default function StatsCard() {
  return (
    <div className="glass-card flex flex-col justify-center p-[26px] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-semibold text-slate-400">חשיפה כוללת · 30 ימים</div>
        <div className="font-mono text-[10px] tracking-widest text-slate-500">REACH</div>
      </div>
      <div
        className="text-[46px] font-light leading-none tracking-tight text-slate-50"
        style={{ textShadow: "0 0 36px rgba(129,140,248,0.45)" }}
      >
        1,248
      </div>
      <div className="mt-4 flex items-center gap-2.5">
        <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-bold text-emerald-300">
          ↗ +14.5%
        </div>
        <span className="text-xs text-slate-500">מול החודש הקודם</span>
      </div>
    </div>
  );
}
