import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";

// Slide-in side drawer for mobile navigation (RTL → opens from the right).
// Surfaces the nav links plus the controls that are hidden from the mobile
// header (Make health pill, user email, logout). Rendered through a portal on
// <body> so it's a true full-screen overlay, unaffected by the header's
// backdrop-filter / stacking contexts. Closes on backdrop click, Escape, or
// route change.
export default function MobileMenu({ open, onClose, navItems, health, user, onSignOut }) {
  const { pathname } = useLocation();

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Close whenever the route changes (e.g. a nav link was tapped).
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!open) return null;

  return createPortal(
    <div className="lg:hidden">
      <div
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm animate-fade-in"
        onMouseDown={onClose}
      />
      <aside className="fixed inset-y-0 right-0 z-[110] flex w-72 max-w-[80vw] flex-col gap-2 overflow-y-auto border-l border-white/10 bg-[#0d0d14] p-5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] animate-slide-in-right">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">תפריט</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור תפריט"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:text-white"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={[
                  "rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                  active
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="my-3 h-px bg-white/[0.07]" />

        <div className={`flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs ${health.text}`}>
          <span className={`h-2 w-2 rounded-full ${health.dot}`} />
          {health.label}
        </div>

        {user?.email && (
          <div className="truncate px-1 py-2 text-xs text-slate-400">{user.email}</div>
        )}

        <button
          type="button"
          onClick={onSignOut}
          className="mt-auto rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition-colors hover:text-white"
        >
          התנתק
        </button>
      </aside>
    </div>,
    document.body,
  );
}
