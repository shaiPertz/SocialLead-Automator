import Spinner from "./Spinner.jsx";

const VARIANTS = {
  // Primary gradient CTA ("שגר לאוטומציה")
  primary:
    "text-white bg-brand-gradient shadow-[0_12px_30px_-10px_rgba(124,58,237,0.65)] hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-12px_rgba(124,58,237,0.8)]",
  // Subtle glass button
  ghost:
    "text-slate-300 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10",
  // AI accent button
  ai: "text-purple-300 border border-purple-500/30 bg-gradient-to-r from-purple-500/15 to-indigo-500/15 hover:from-purple-500/25 hover:to-indigo-500/25",
};

export default function Button({
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}
