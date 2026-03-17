import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import Input from "../components/ui/Input.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, loading } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const res = await login(email, password);
    if (!res.ok) setError(res.message);
    else nav("/app");
  }

  return (
    <div className="relative mx-auto grid min-h-screen max-w-6xl place-items-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 fx-grid opacity-35" />

      <div className="w-full max-w-md">
        <div className="mb-6 text-center fx-fade-up">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 font-black shadow-lg shadow-fuchsia-500/15">
            FX
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Continue your streak, complete missions, and unlock new insights.
          </p>
        </div>

        <Card className="fx-fade-up">
          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {error ? (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
                {error}
              </div>
            ) : null}
            <Button disabled={loading} className="w-full">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm text-slate-300">
            New here?{" "}
            <Link className="font-semibold text-white/95 hover:text-white hover:underline" to="/register">
              Create an account
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

