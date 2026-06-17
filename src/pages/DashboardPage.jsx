import { useAuth } from "../hooks/useAuth.js";
import AuroraBackground from "../components/ui/AuroraBackground.jsx";
import PublisherCard from "../features/publisher/PublisherCard.jsx";

export default function DashboardPage() {
  const { user, signOut } = useAuth();

  return (
    <div className="relative min-h-screen overflow-x-hidden px-6 py-10 md:px-12">
      <AuroraBackground />
      <div className="relative z-10 mx-auto max-w-[1280px]">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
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

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-indigo-200 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              Make.com Webhook · פעיל
            </div>
            <div className="hidden max-w-[180px] truncate text-xs text-slate-400 sm:block">{user?.email}</div>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:text-white"
            >
              התנתק
            </button>
          </div>
        </div>

        <PublisherCard />
      </div>
    </div>
  );
}
