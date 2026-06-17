import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useToast } from "../hooks/useToast.js";
import Button from "../components/ui/Button.jsx";
import AuroraBackground from "../components/ui/AuroraBackground.jsx";

export default function LoginPage() {
  const { user, loading, signIn, signUp } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState("signIn"); // signIn | signUp
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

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
