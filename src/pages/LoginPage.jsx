import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useToast } from "../hooks/useToast.js";
import Button from "../components/ui/Button.jsx";
import AuroraBackground from "../components/ui/AuroraBackground.jsx";

function GoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

export default function LoginPage() {
  const { user, loading, signIn, signUp, signInWithGoogle } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState("signIn"); // signIn | signUp
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  async function handleGoogle() {
    setGoogleLoading(true);
    const { error } = await signInWithGoogle(); // redirects away on success
    if (error) {
      toast.error(error.message);
      setGoogleLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const action = mode === "signIn" ? signIn : signUp;
    const { error } = await action(email, password);
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (mode === "signUp") {
      toast.success("נרשמת בהצלחה! בדוק את המייל לאישור, ואז התחבר.");
      setMode("signIn");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <AuroraBackground />
      <div className="glass-card relative z-10 w-full max-w-sm p-8">
        <div className="mb-6 flex items-center justify-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg,#6366f1,#a855f7)" }}
          />
          <div className="text-xl font-bold text-slate-50">
            Omni
            <span className="bg-brand-gradient bg-clip-text text-transparent">
              Publisher
            </span>
          </div>
        </div>

        <h1 className="mb-1 text-center text-lg font-bold text-slate-50">
          {mode === "signIn" ? "התחברות" : "יצירת חשבון"}
        </h1>
        <p className="mb-6 text-center text-sm text-slate-400">
          מנוע הפצת תוכן רב-ערוצי
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            required
            placeholder="כתובת מייל"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-brand/50"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="סיסמה"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-brand/50"
          />
          <Button type="submit" loading={submitting} className="w-full">
            {mode === "signIn" ? "התחבר" : "הירשם"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-white/10" />
          או
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <Button
          variant="ghost"
          onClick={handleGoogle}
          loading={googleLoading}
          className="w-full"
        >
          {!googleLoading && <GoogleIcon />}
          התחבר עם Google
        </Button>

        <button
          type="button"
          onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
          className="mt-5 w-full text-center text-sm text-slate-400 transition-colors hover:text-slate-200"
        >
          {mode === "signIn" ? "אין לך חשבון? הירשם" : "יש לך חשבון? התחבר"}
        </button>
      </div>
    </div>
  );
}
