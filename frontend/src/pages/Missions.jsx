import React, { useEffect, useMemo, useState } from "react";
import { FaBolt } from "react-icons/fa";
import Card from "../components/ui/Card.jsx";
import ProgressBar from "../components/ui/ProgressBar.jsx";
import { api } from "../services/api";

function MissionRow({ m }) {
  const pct = Math.round(((m.progress || 0) / Math.max(1, m.target || 1)) * 100);
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 transition-all duration-300 hover:bg-white/7 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-300">{m.scope}</div>
          <div className="mt-2 text-base font-extrabold tracking-tight text-slate-100">{m.title}</div>
          <div className="mt-1 text-sm leading-relaxed text-slate-300">{m.description}</div>
        </div>
        <div
          className={[
            "rounded-xl px-3 py-1 text-xs font-bold",
            m.status === "completed" ? "bg-emerald-500/15 text-emerald-200" : "bg-white/5 text-slate-200",
          ].join(" ")}
        >
          {m.status}
        </div>
      </div>
      <div className="mt-3">
        <ProgressBar value={pct} labelLeft={`${m.progress || 0}/${m.target}`} labelRight={`${pct}%`} />
      </div>
    </div>
  );
}

export default function Missions() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const { data } = await api.get("/api/gamification/summary");
      if (!mounted) return;
      setData(data);
      setLoading(false);
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const missions = useMemo(() => (data?.missions || []).slice().sort((a, b) => (a.status === b.status ? 0 : a.status === "active" ? -1 : 1)), [data]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-300">Gamification</div>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Adaptive Missions</h2>
        <p className="mt-1 text-sm text-slate-300">
          Missions adapt to your behavior tier (beginner → active) and reinforce consistency.
        </p>
      </div>

      {loading ? (
        <Card>Loading missions…</Card>
      ) : (
        <>
          <Card className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-indigo-500/35 via-purple-500/20 to-fuchsia-500/10 blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Mission engine</div>
                <div className="mt-1 text-sm text-slate-300">
                  Complete missions to earn bonus XP and keep your discipline score trending upward.
                </div>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5">
                <FaBolt />
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {missions.length ? missions.map((m) => <MissionRow key={m._id} m={m} />) : <Card>No missions yet.</Card>}
          </div>
        </>
      )}
    </div>
  );
}

