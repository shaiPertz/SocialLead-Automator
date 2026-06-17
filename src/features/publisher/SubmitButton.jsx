import Spinner from "../../components/ui/Spinner.jsx";

export default function SubmitButton({ onClick, disabled, loading }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2.5 rounded-xl bg-brand-gradient px-[30px] py-[13px] text-sm font-bold text-white shadow-[0_12px_30px_-10px_rgba(124,58,237,0.65)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-12px_rgba(124,58,237,0.8)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
    >
      {loading ? (
        <Spinner className="h-4 w-4" />
      ) : (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="13 17 18 12 13 7" />
          <line x1="6" y1="12" x2="18" y2="12" />
        </svg>
      )}
      שגר לאוטומציה
    </button>
  );
}
