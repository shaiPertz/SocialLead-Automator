import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { useMakeHealth } from "../../hooks/useMakeHealth.js";
import NotificationBell from "./NotificationBell.jsx";
import MobileMenu from "./MobileMenu.jsx";

const HEALTH = {
  ok: { dot: "bg-emerald-400 shadow-[0_0_10px_#34d399]", text: "text-indigo-200", label: "Make.com Webhook · פעיל" },
  error: { dot: "bg-rose-500 shadow-[0_0_10px_#f43f5e]", text: "text-rose-200", label: "Make.com Webhook · לא פעיל" },
  unknown: { dot: "bg-slate-500", text: "text-slate-300", label: "Make.com Webhook · לא ידוע" },
};

const NAV_ITEMS = [
  { to: "/", label: "פוסט חדש" },
  { to: "/scheduled", label: "מתוזמנים" },
  { to: "/history", label: "היסטוריית פוסטים" },
];

export default function AppHeader() {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const health = HEALTH[useMakeHealth()] ?? HEALTH.unknown;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-7">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-[42px] w-[42px] items-center justify-center gap-[3px] rounded-xl shadow-[0_8px_24px_-8px_rgba(124,58,237,0.7)]"
            style={{ background: "linear-gradient(135deg,#6366f1,#a855f7)" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          </div>
          <div>
            <div className="text-xl font-bold leading-tight tracking-tight text-slate-50">
              Omni
              <span className="bg-brand-gradient bg-clip-text text-transparent">Publisher</span>
            </div>
            <div className="font-mono text-[10px] tracking-[1.5px] text-slate-500">
              CONTENT DISTRIBUTION ENGINE
            </div>
          </div>
        </div>

        <nav className="hidden items-center gap-1.5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={[
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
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
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <NotificationBell />
        <div className={`hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs backdrop-blur-md lg:flex ${health.text}`}>
          <span className={`h-2 w-2 rounded-full ${health.dot}`} />
          {health.label}
        </div>
        <div className="hidden max-w-[180px] truncate text-xs text-slate-400 lg:block">{user?.email}</div>
        <button
          type="button"
          onClick={signOut}
          className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:text-white lg:block"
        >
          התנתק
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="פתח תפריט"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:text-white lg:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        navItems={NAV_ITEMS}
        health={health}
        user={user}
        onSignOut={signOut}
      />
    </div>
  );
}
