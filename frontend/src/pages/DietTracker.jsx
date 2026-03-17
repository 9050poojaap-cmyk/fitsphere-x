import React, { useEffect, useMemo, useState } from "react";
import Card from "../components/ui/Card.jsx";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import { api } from "../services/api";
import { formatDate } from "../utils/format";
import { useCelebration } from "../context/CelebrationContext.jsx";

const Select = ({ label, value, onChange, options }) => (
  <label className="block">
    <div className="mb-1.5 text-xs font-semibold tracking-wide text-slate-200/90">{label}</div>
    <select
      className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2.5 text-sm text-slate-100 outline-none transition-all duration-300 focus:border-indigo-400/60 focus:bg-slate-950/60 focus:ring-2 focus:ring-indigo-400/20"
      value={value}
      onChange={onChange}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  </label>
);

export default function DietTracker() {
  const { celebrate } = useCelebration();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    mealType: "lunch",
    foodName: "Chicken bowl",
    calories: 650,
    protein: 35,
    carbs: 70,
    fats: 18,
    mealTime: new Date().toISOString().slice(0, 16),
  });
  const [status, setStatus] = useState("");

  async function load() {
    const { data } = await api.get("/api/diet");
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  const todayTotals = useMemo(() => {
    const key = new Date().toISOString().slice(0, 10);
    const today = items.filter((m) => new Date(m.mealTime).toISOString().slice(0, 10) === key);
    const sum = (k) => today.reduce((s, x) => s + (Number(x[k]) || 0), 0);
    return {
      calories: Math.round(sum("calories")),
      protein: Math.round(sum("protein")),
      carbs: Math.round(sum("carbs")),
      fats: Math.round(sum("fats")),
      count: today.length,
    };
  }, [items]);

  async function addMeal() {
    setStatus("Saving...");
    try {
      const { data } = await api.post("/api/diet", {
        ...form,
        calories: Number(form.calories),
        protein: Number(form.protein),
        carbs: Number(form.carbs),
        fats: Number(form.fats),
        mealTime: new Date(form.mealTime).toISOString(),
      });

      celebrate({
        xp: 10,
        title: "+10 XP 🎉",
        subtitle: "Meal logged. Nutrition awareness +1.",
        icon: "heart",
      });

      if (data?.gamification?.missionDelta?.completedMissionIds?.length) {
        celebrate({
          xp: 25,
          title: "Mission completed 🎯",
          subtitle: "Bonus XP awarded. Keep the streak alive.",
          icon: "trophy",
        });
      }

      setStatus("Logged (+10 XP, missions updated)");
      await load();
      setTimeout(() => setStatus(""), 1400);
    } catch (e) {
      setStatus(e?.response?.data?.message || "Failed to log meal");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-300">Nutrition</div>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Diet & Nutrition</h2>
        <p className="mt-1 text-sm text-slate-300">Log meals to build nutrition awareness and boost discipline score.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">Log meal</div>
              <div className="mt-1 text-xs text-slate-300">Meals fuel missions and discipline score.</div>
            </div>
            <div className="text-xs text-slate-300">{status}</div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
            <Select
              label="Meal type"
              value={form.mealType}
              onChange={(e) => setForm({ ...form, mealType: e.target.value })}
              options={[
                { value: "breakfast", label: "Breakfast" },
                { value: "lunch", label: "Lunch" },
                { value: "dinner", label: "Dinner" },
                { value: "snack", label: "Snack" },
              ]}
            />
            <Input label="Food name" value={form.foodName} onChange={(e) => setForm({ ...form, foodName: e.target.value })} />
            <Input label="Calories" type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
            <Input label="Protein" type="number" value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
            <Input label="Carbs" type="number" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
            <Input label="Fats" type="number" value={form.fats} onChange={(e) => setForm({ ...form, fats: e.target.value })} />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <Input
              label="Meal time"
              type="datetime-local"
              value={form.mealTime}
              onChange={(e) => setForm({ ...form, mealTime: e.target.value })}
            />
            <div className="flex items-end gap-3">
              <Button onClick={addMeal}>Log (+10 XP)</Button>
              <div className="hidden md:block" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="text-sm font-semibold">Today totals</div>
          <div className="mt-4 space-y-2 text-sm text-slate-200/90">
            <div className="flex justify-between">
              <span className="text-slate-300">Meals logged</span>
              <span className="font-semibold">{todayTotals.count}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Calories</span>
              <span className="font-semibold">{todayTotals.calories}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Protein (g)</span>
              <span className="font-semibold">{todayTotals.protein}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Carbs (g)</span>
              <span className="font-semibold">{todayTotals.carbs}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Fats (g)</span>
              <span className="font-semibold">{todayTotals.fats}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-semibold">Recent meals</div>
          <div className="text-xs text-slate-300">Last 300 entries</div>
        </div>
        <div className="divide-y divide-white/10">
          {items.length ? (
            items.slice(0, 30).map((m) => (
              <div key={m._id} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-semibold">
                    {m.mealType} • {m.foodName}
                  </div>
                  <div className="text-xs text-slate-300">
                    {m.calories} kcal • P{m.protein} C{m.carbs} F{m.fats}
                  </div>
                </div>
                <div className="text-xs text-slate-400">{formatDate(m.mealTime)}</div>
              </div>
            ))
          ) : (
            <div className="py-6 text-sm text-slate-300">No meals yet. Logging meals boosts mission completion and insights.</div>
          )}
        </div>
      </Card>
    </div>
  );
}

