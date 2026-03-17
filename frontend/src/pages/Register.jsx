import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import Input from "../components/ui/Input.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register, loading } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const res = await register(name, email, password);
    if (!res.ok) setError(res.message);
    else nav("/app");
  }

  return (
    <div className="relative mx-auto grid min-h-screen max-w-6xl place-items-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 fx-grid opacity-35" />

      <div className="w-full max-w-md">
        <div className="mb-6 text-center fx-fade-up">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-gradient-to-br from-emerald-500 via-cyan-500 to-indigo-500 font-black shadow-lg shadow-cyan-500/15">
            FX
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Create your FitSphere</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Start streaks, earn XP, and unlock adaptive missions tailored to your behavior.
          </p>
        </div>

        <Card className="fx-fade-up">
          <form onSubmit={onSubmit} className="space-y-4">
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
            <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" autoComplete="email" />
            <Input
              label="Password (min 8 chars)"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            {error ? (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
                {error}
              </div>
            ) : null}
            <Button disabled={loading} className="w-full">
              {loading ? "Creating..." : "Create account"}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm text-slate-300">
            Already have an account?{" "}
            <Link className="font-semibold text-white/95 hover:text-white hover:underline" to="/login">
              Sign in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

