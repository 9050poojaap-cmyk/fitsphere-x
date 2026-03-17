import React, { useEffect, useMemo, useState } from "react";
import { ResponsiveContainer, Line, LineChart, Tooltip, XAxis, YAxis, Bar, BarChart } from "recharts";
import Card from "../components/ui/Card.jsx";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import { api } from "../services/api";
import { formatWeekKey, formatDate } from "../utils/format";
import { useCelebration } from "../context/CelebrationContext.jsx";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/90 px-3 py-2 text-xs text-slate-200 shadow-lg shadow-black/40 backdrop-blur">
      <div className="font-semibold text-slate-100">{label}</div>
      <div className="mt-1 space-y-1">
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-4">
            <span className="text-slate-300">{p.name}</span>
            <span className="font-semibold" style={{ color: p.color }}>
              {p.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProgressAnalytics() {
  const { celebrate } = useCelebration();
  const [analytics, setAnalytics] = useState(null);
  const [weights, setWeights] = useState([]);
  const [form, setForm] = useState({ weightKg: 70, date: new Date().toISOString().slice(0, 10) });
  const [status, setStatus] = useState("");

  async function load() {
    const [a, w] = await Promise.all([api.get("/api/analytics"), api.get("/api/weight")]);
    setAnalytics(a.data);
    setWeights(w.data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  const weeklyWorkouts = useMemo(() => {
    const rows = analytics?.charts?.weeklyWorkoutFrequency || [];
    return rows.map((r) => ({ week: formatWeekKey(r.weekKey), workouts: r.workouts }));
  }, [analytics]);

  const disciplineTrend = useMemo(() => {
    const rows = analytics?.charts?.disciplineScoreTrend || [];
    return rows.map((r) => ({ week: formatWeekKey(r.weekKey), score: r.score ?? 0 }));
  }, [analytics]);

  async function logWeight() {
    setStatus("Saving...");
    try {
      const { data } = await api.post("/api/weight", {
        weightKg: Number(form.weightKg),
        date: new Date(`${form.date}T12:00:00.000Z`).toISOString(),
      });

      celebrate({
        xp: 5,
        title: "+5 XP 🎉",
        subtitle: "Weight recorded. Progress tracked.",
        icon: "trophy",
      });

      if (data?.gamification?.missionDelta?.completedMissionIds?.length) {
        celebrate({
          xp: 25,
          title: "Mission completed 🎯",
          subtitle: "Bonus XP awarded. Nice momentum.",
          icon: "heart",
        });
      }

      setStatus("Logged (+5 XP)");
      await load();
      setTimeout(() => setStatus(""), 1200);
    } catch (e) {
      setStatus(e?.response?.data?.message || "Failed to log weight");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-300">Analytics</div>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Progress Analytics</h2>
        <p className="mt-1 text-sm text-slate-300">Trends, comparisons, and discipline scoring for habit engineering.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 text-sm font-semibold">Weekly workout frequency</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyWorkouts}>
                <XAxis dataKey="week" stroke="rgba(148,163,184,.6)" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(148,163,184,.6)" tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar name="Workouts" dataKey="workouts" fill="rgba(99,102,241,.6)" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="mb-3 text-sm font-semibold">Log weight</div>
          <div className="space-y-3">
            <Input label="Weight (kg)" type="number" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
            <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Button onClick={logWeight}>Save (+5 XP)</Button>
            <div className="text-sm text-slate-300">{status}</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 text-sm font-semibold">Discipline score trend</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={disciplineTrend}>
                <XAxis dataKey="week" stroke="rgba(148,163,184,.6)" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(148,163,184,.6)" tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotoneX" name="Discipline" dataKey="score" stroke="rgba(34,197,94,.95)" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold">Weight entries</div>
            <div className="text-xs text-slate-300">Goal comparison can be added next</div>
          </div>
          <div className="divide-y divide-white/10">
            {weights.length ? (
              weights.slice(0, 12).map((w) => (
                <div key={w._id} className="flex items-center justify-between py-3">
                  <div className="text-sm font-semibold">{w.weightKg} kg</div>
                  <div className="text-xs text-slate-400">{formatDate(w.date)}</div>
                </div>
              ))
            ) : (
              <div className="py-6 text-sm text-slate-300">No weight logs yet. Add one to unlock trend charts.</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

