"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { content } from "@/content";

export default function LoginPage() {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) {
      window.location.href = "/";
    } else {
      setError(true);
      setLoading(false);
    }
  };

  return (
    <main className="stars-bg fixed inset-0 flex items-center justify-center bg-night px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(106,53,216,0.35),transparent_50%),radial-gradient(circle_at_75%_80%,rgba(255,79,163,0.18),transparent_50%)]" />
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 1.4 }}
        className="relative flex w-full max-w-sm flex-col items-center gap-6 text-center"
      >
        <span className="text-4xl">🌙</span>
        <h1 className="font-display text-4xl italic text-starlight text-glow">My Little Universe</h1>
        <p className="font-sans text-xs tracking-wider text-starlight/60">{content.passwordHint}</p>
        <motion.input
          animate={error ? { x: [0, -10, 10, -6, 6, 0] } : {}}
          transition={{ duration: 0.5 }}
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Нууц үг"
          autoFocus
          className="w-full rounded-full border border-white/20 bg-white/5 px-6 py-3 text-center font-sans text-sm tracking-[0.3em] text-starlight outline-none backdrop-blur-md placeholder:tracking-normal placeholder:text-starlight/30 focus:border-white/50 focus:shadow-[0_0_30px_rgba(190,160,255,0.4)]"
        />
        {error && <p className="font-sans text-xs text-rose">Буруу байна, дахиад оролдоорой ✨</p>}
        <button
          disabled={loading}
          className="rounded-full border border-white/25 bg-white/5 px-8 py-3 font-sans text-xs tracking-[0.35em] text-starlight transition hover:border-white/60 hover:shadow-[0_0_40px_rgba(190,160,255,0.55)] disabled:opacity-50"
        >
          {loading ? "…" : "НЭЭХ"}
        </button>
      </motion.form>
    </main>
  );
}
