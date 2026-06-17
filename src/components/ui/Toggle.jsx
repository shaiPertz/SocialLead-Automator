// Generic on/off switch. Used by ScheduleField and anywhere a boolean toggle
// is needed. Controlled via `checked` + `onChange(next)`.
export default function Toggle({ checked, onChange, label, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3">
      <span className="relative inline-block h-6 w-11">
        <input
          id={id}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="absolute inset-0 rounded-full bg-white/10 transition-colors peer-checked:bg-indigo-brand" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
      </span>
      {label && <span className="text-sm text-slate-300">{label}</span>}
    </label>
  );
}
