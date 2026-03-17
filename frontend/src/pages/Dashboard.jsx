import React, { useEffect, useMemo, useState } from "react";
import {
  FaBrain,
  FaBullseye,
  FaChartLine,
  FaDumbbell,
  FaFire,
  FaMedal,
  FaTrophy,
  FaClock,
  FaUtensils,
  FaWeight,
} from "react-icons/fa";
import {
  ResponsiveContainer,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  BarChart,
} from "recharts";

import Card from "../components/ui/Card.jsx";
import ProgressBar from "../components/ui/ProgressBar.jsx";
import { api } from "../services/api";
import { formatDate } from "../utils/format";

function Stat({ label, value, icon: Icon, accent = "from-blue-500 to-fuchsia-500" }) {
  return (
    <Card className="group relative overflow-hidden p-5">
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className={`absolute -right-14 -top-14 h-44 w-44 rounded-full bg-gradient-to-br ${accent} opacity-25 blur-3xl`} />
        <div className="absolute inset-0 bg-gradient-to-b from-white/8 to-transparent" />
      </div>
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">{label}</div>
          <div className="mt-2 text-3xl font-extrabold tracking-tight">{value}</div>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-slate-100 transition-all duration-300 group-hover:scale-105 group-hover:bg-white/10">
          <Icon className="text-lg" />
        </div>
      </div>
    </Card>
  );
}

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

function TimelineIcon({ type }) {
  const base =
    "relative grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/6 text-slate-100";

  if (type === "workout") {
    return (
      <div className={`${base} shadow-lg shadow-indigo-500/15`}>
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-indigo-500/10 blur-xl" />
        <FaDumbbell className="relative" />
      </div>
    );
  }
  if (type === "meal") {
    return (
      <div className={`${base} shadow-lg shadow-emerald-500/15`}>
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-emerald-500/10 blur-xl" />
        <FaUtensils className="relative" />
      </div>
    );
  }
  if (type === "weight") {
    return (
      <div className={`${base} shadow-lg shadow-cyan-500/15`}>
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-cyan-500/10 blur-xl" />
        <FaWeight className="relative" />
      </div>
    );
  }
  if (type === "mission") {
    return (
      <div className={`${base} shadow-lg shadow-violet-500/15`}>
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-violet-500/10 blur-xl" />
        <FaBullseye className="relative" />
      </div>
    );
  }
  if (type === "achievement") {
    return (
      <div className={`${base} shadow-lg shadow-fuchsia-500/15`}>
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-fuchsia-500/10 blur-xl" />
        <FaTrophy className="relative" />
      </div>
    );
  }
  return (
    <div className={`${base} shadow-lg shadow-slate-500/10`}>
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-slate-500/10 blur-xl" />
      <FaClock className="relative" />
    </div>
  );
}

function formatTime(d) {
  const dt = new Date(d);
  return dt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function isToday(d) {
  const dt = new Date(d);
  const now = new Date();
  return (
    dt.getFullYear() === now.getFullYear() &&
    dt.getMonth() === now.getMonth() &&
    dt.getDate() === now.getDate()
  );
}

function milestoneMessage(streakDays) {
  if (streakDays >= 30) return "30-day streak. That’s elite consistency.";
  if (streakDays >= 14) return "Two-week streak. Your habit is solidifying.";
  if (streakDays >= 7) return "7-day streak. Weekly rhythm unlocked.";
  if (streakDays >= 3) return "3-day streak. Momentum is building.";
  return null;
}

function generateCoachInsight(summary, analytics) {
  try {
    const streak = summary?.streak?.current ?? 0;
    const discipline = summary?.discipline?.score ?? null;

    const weekly = analytics?.charts?.weeklyWorkoutFrequency || [];
    const workoutsThisWeek = weekly.length ? Number(weekly[weekly.length - 1]?.workouts || 0) : null;

    const missions = summary?.missions || [];
    const active = missions.filter((m) => m.status === "active");
    const missionMaxPct = active.length
      ? Math.max(
          ...active.map((m) => Math.round(((m.progress || 0) / Math.max(1, m.target || 1)) * 100))
        )
      : null;

    const intakeVsBurn = analytics?.charts?.calorieIntakeVsBurn || [];
    const last7 = intakeVsBurn.slice(-7);
    const intake7 = last7.reduce((s, x) => s + (Number(x.intake) || 0), 0);
    const burned7 = last7.reduce((s, x) => s + (Number(x.burned) || 0), 0);
    const intakeHighVsBurn = intake7 > Math.max(1, burned7) * 1.35 && intake7 > 1400;

    // Rules (priority-based)
    if (workoutsThisWeek === 0) {
      return "Your activity is low this week. Try a 20 minute workout today to kickstart your streak.";
    }
    if (typeof workoutsThisWeek === "number" && workoutsThisWeek < 2) {
      return "Consistency is key. One short workout today will improve your discipline score.";
    }
    if (streak >= 3) {
      return "Great momentum! Keep your streak alive with another workout today.";
    }
    if (intakeHighVsBurn) {
      return "Nutrition intake is high relative to activity. Consider a short cardio session to rebalance the day.";
    }
    if (typeof missionMaxPct === "number" && missionMaxPct >= 70) {
      return "You’re close to completing your missions. Finish strong this week.";
    }
    if (typeof discipline === "number" && discipline < 55) {
      return "Your discipline score can improve this week. Aim for 2 small workouts and consistent meal logs.";
    }
  } catch {
    // fall through
  }
  return "Stay consistent. Small daily actions build long-term results.";
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      try {
        const [s, a] = await Promise.all([
          api.get("/api/gamification/summary"),
          api.get("/api/analytics"),
        ]);

        if (!mounted) return;

        setSummary(s.data);
        setAnalytics(a.data);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  const xpPct = useMemo(() => {
    const p = summary?.xpProgress?.percent ?? 0;
    return Math.round(p * 100);
  }, [summary]);

  const intakeVsBurn = useMemo(() => {
    const rows = analytics?.charts?.calorieIntakeVsBurn || [];

    return rows.map((r) => ({
      date: r.dateKey.slice(5),
      intake: r.intake,
      burned: r.burned,
    }));
  }, [analytics]);

  const streakSeries = useMemo(() => {
    const rows = analytics?.charts?.streakProgression || [];

    return rows.map((r) => ({
      date: r.dateKey.slice(5),
      streak: r.streak,
    }));
  }, [analytics]);

  const weightSeries = useMemo(() => {
    const rows = analytics?.charts?.weightTrend || [];

    return rows.map((r) => ({
      date: formatDate(r.date),
      weight: r.weightKg,
    }));
  }, [analytics]);

  const timeline = analytics?.timeline || [];
  const insights = analytics?.insights || [];
  const suggestions = analytics?.suggestions || [];

  const coachInsight = useMemo(() => generateCoachInsight(summary, analytics), [summary, analytics]);

  const activityFeed = useMemo(() => {
    const feed = (timeline || []).map((t) => ({
      ...t,
      at: new Date(t.at),
      type: t.type,
      celebration: null,
    }));

    // Add mission completion events from already-loaded gamification summary (no backend changes).
    const completedMissions = (summary?.missions || [])
      .filter((m) => m.status === "completed" && m.completedAt)
      .slice(0, 10)
      .map((m) => ({
        type: "mission",
        at: new Date(m.completedAt),
        title: `Mission completed`,
        subtitle: m.title,
        meta: { id: m._id },
        celebration: `Nice work—mission cleared. Bonus XP awarded.`,
      }));

    // Streak milestone “moment” (if hit today)
    const streakDays = summary?.streak?.current || 0;
    const milestone = milestoneMessage(streakDays);
    const streakEvent =
      milestone && summary?.streak?.lastActiveDateKey
        ? {
            type: "streak",
            at: new Date(`${summary.streak.lastActiveDateKey}T12:00:00.000Z`),
            title: `Streak milestone`,
            subtitle: `${streakDays}-day streak`,
            meta: { streakDays },
            celebration: milestone,
          }
        : null;

    // Celebration: first workout achievement (already in timeline payload as an achievement)
    const enhanced = feed.map((e) => {
      if (e.type === "achievement" && (e.meta?.key === "first_workout" || /first workout/i.test(e.title))) {
        return { ...e, celebration: "First workout logged. This is where the streak begins." };
      }
      return e;
    });

    const merged = [...enhanced, ...completedMissions, ...(streakEvent && isToday(streakEvent.at) ? [streakEvent] : [])];
    merged.sort((a, b) => new Date(b.at) - new Date(a.at));
    return merged.slice(0, 25);
  }, [timeline, summary]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-300">
            Adaptive Fitness Intelligence
          </div>

          <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Dashboard</h2>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Your habits, streak physics, and mission system in one premium cockpit.
          </p>
        </div>
      </div>

      {loading ? (
        <Card>Loading your metrics…</Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Stat
              label="Current streak"
              value={`${summary?.streak?.current || 0} days`}
              icon={FaFire}
              accent="from-orange-500 to-rose-500"
            />

            <Stat
              label="XP / Level"
              value={`${summary?.xp?.xp || 0} XP • L${summary?.xp?.level || 1}`}
              icon={FaChartLine}
              accent="from-emerald-500 to-cyan-500"
            />

            <Stat
              label="Discipline score (week)"
              value={`${summary?.discipline?.score ?? 0}/100`}
              icon={FaBullseye}
              accent="from-indigo-500 to-purple-500"
            />
          </div>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Level progress</div>
                <div className="text-xs text-slate-300">
                  L{summary?.xpProgress?.level} • {summary?.xpProgress?.currentXp} XP
                </div>
              </div>

              <div className="text-xs text-slate-300">
                Next: {summary?.xpProgress?.nextThreshold} XP
              </div>
            </div>

            <ProgressBar value={xpPct} labelLeft="XP" labelRight={`${xpPct}%`} />
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <div className="mb-3 text-sm font-semibold">
                Calorie intake vs burn (14 days)
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={intakeVsBurn}>
                    <XAxis
                      dataKey="date"
                      stroke="rgba(148,163,184,.6)"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis stroke="rgba(148,163,184,.6)" tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar name="Intake" dataKey="intake" fill="rgba(99,102,241,.55)" radius={[10, 10, 0, 0]} />
                    <Bar name="Burned" dataKey="burned" fill="rgba(34,197,94,.55)" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <div className="mb-3 text-sm font-semibold">
                Streak progression (30 days)
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={streakSeries}>
                    <XAxis
                      dataKey="date"
                      stroke="rgba(148,163,184,.6)"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis stroke="rgba(148,163,184,.6)" tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Line
                      type="monotoneX"
                      dataKey="streak"
                      name="Streak"
                      stroke="rgba(249,115,22,.95)"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <Card>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Activity feed</div>
                <div className="mt-1 text-xs text-slate-300">
                  A live stream of your workouts, nutrition, weigh-ins, missions, and wins.
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="pointer-events-none absolute left-5 top-0 h-full w-px bg-gradient-to-b from-white/18 via-white/10 to-transparent" />
              {activityFeed.length ? (
                <div className="space-y-4">
                  {activityFeed.map((e) => (
                    <div key={`${e.type}-${e.at}-${e.title}`} className="relative flex gap-4">
                      <div className="relative z-10 mt-1">
                        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950/40 ring-1 ring-inset ring-white/10">
                          <TimelineIcon type={e.type} />
                        </div>
                      </div>

                      <div className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 backdrop-blur transition-all duration-300 hover:bg-white/7">
                        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                          <div className="min-w-0">
                            <div className="flex items-start gap-2">
                              <div className="text-sm font-extrabold tracking-tight text-slate-100">{e.title}</div>
                              {e.celebration ? (
                                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                                  Celebrate
                                </span>
                              ) : null}
                            </div>
                            <div className="mt-0.5 text-sm text-slate-300">{e.subtitle}</div>
                            {e.celebration ? (
                              <div className="mt-2 rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2 text-sm text-slate-200">
                                {e.celebration}
                              </div>
                            ) : null}
                          </div>

                          <div className="shrink-0 text-right">
                            <div className="text-xs font-semibold text-slate-200/90">{formatDate(e.at)}</div>
                            <div className="mt-0.5 text-[11px] text-slate-400">{formatTime(e.at)}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-sm text-slate-300">
                  No activity yet—log your first workout.
                </div>
              )}
            </div>

            {/* AI Fitness Coach (frontend-only insight) */}
            <div className="mt-5 fx-fade-up">
              <Card className="relative overflow-hidden">
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-indigo-500/30 via-purple-500/20 to-fuchsia-500/10 blur-3xl" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-70" />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <FaBrain className="text-indigo-200/90" />
                      <div className="text-sm font-extrabold tracking-tight text-slate-100">AI Fitness Coach</div>
                    </div>
                    <div className="mt-1 text-xs text-slate-300/80">Smart suggestions based on your activity</div>
                    <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-sm text-slate-100">
                      <span className="font-semibold text-indigo-100">Coach insight:</span>{" "}
                      <span className="text-slate-200/95">{coachInsight}</span>
                    </div>
                  </div>
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5">
                    <FaBrain className="text-lg text-indigo-200/90" />
                  </div>
                </div>
              </Card>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Behavior insights</div>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {(insights.length ? insights : ["Log more activity to unlock behavior insights."]).slice(0, 3).map((t) => (
                    <li key={t} className="rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Smart suggestions</div>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {(suggestions.length ? suggestions : ["Complete your health profile for personalized recommendations."]).slice(0, 3).map((t) => (
                    <li key={t} className="rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}