"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { staffFetch, ui } from "@/components/staff/api";

export default function StaffLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    staffFetch("/api/staff/session")
      .then(() => router.replace("/staff"))
      .catch(() => {});
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await staffFetch("/api/staff/session", {
        method: "POST",
        body: JSON.stringify({ username, passcode }),
      });
      router.replace("/staff");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen neo-grid-bg flex items-center justify-center px-4 py-16">
      <form onSubmit={submit} className={`${ui.panel} w-full max-w-sm p-7 space-y-5`}>
        <div className="space-y-2">
          <div className="inline-block -rotate-1 px-3 py-1 bg-gold border-2 border-black text-[#0b0714] font-black text-[10px] uppercase tracking-widest shadow-[3px_3px_0px_0px_#000]">
            Project Athena · Staff
          </div>
          <h1 className={`${ui.heading} text-3xl`}>Team Dashboard</h1>
          <p className="text-cream/60 text-sm">Sign in with the username and passcode the Secretariat gave you.</p>
        </div>

        <div>
          <label className={ui.label} htmlFor="username">Username</label>
          <input
            id="username"
            className={ui.input}
            autoComplete="username"
            autoCapitalize="none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. aparna"
            required
          />
        </div>
        <div>
          <label className={ui.label} htmlFor="passcode">Passcode</label>
          <input
            id="passcode"
            type="password"
            className={`${ui.input} font-mono tracking-widest uppercase`}
            autoComplete="current-password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        {error && (
          <p role="alert" className="text-rose-300 text-sm border-l-2 border-rose-500 pl-3">
            {error}
          </p>
        )}

        <button type="submit" className={`${ui.btn} w-full py-3`} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
          Sign in
        </button>
      </form>
    </div>
  );
}
