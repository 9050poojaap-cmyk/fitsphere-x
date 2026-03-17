import React, { useEffect, useState } from "react";
import Card from "../components/ui/Card.jsx";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import { api } from "../services/api";

const Select = ({ label, value, onChange, options }) => (
  <label className="block">
    <div className="mb-1 text-xs font-medium text-slate-200/90">{label}</div>
    <select
      className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-400/60"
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

export default function Profile() {
  const [form, setForm] = useState({
    age: 25,
    heightCm: 170,
    weightKg: 70,
    gender: "other",
    fitnessGoal: "maintain",
    activityLevel: "moderate",
  });
  const [computed, setComputed] = useState({ bmi: null, recommendedDailyCalories: null });
  const [status, setStatus] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      const { data } = await api.get("/api/profile");
      if (!mounted) return;
      if (data.profile) {
        const p = data.profile;
        setForm({
          age: p.age ?? 25,
          heightCm: p.heightCm ?? 170,
          weightKg: p.weightKg ?? 70,
          gender: p.gender ?? "other",
          fitnessGoal: p.fitnessGoal ?? "maintain",
          activityLevel: p.activityLevel ?? "moderate",
        });
        setComputed({ bmi: p.bmi ?? null, recommendedDailyCalories: p.recommendedDailyCalories ?? null });
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function save() {
    setStatus("Saving...");
    try {
      const { data } = await api.put("/api/profile", {
        ...form,
        age: Number(form.age),
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
      });
      setComputed({
        bmi: data.profile?.bmi ?? null,
        recommendedDailyCalories: data.profile?.recommendedDailyCalories ?? null,
      });
      setStatus("Saved");
      setTimeout(() => setStatus(""), 1200);
    } catch (e) {
      setStatus(e?.response?.data?.message || "Save failed");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Health Profile</h2>
        <p className="mt-1 text-sm text-slate-300">This powers your adaptive missions and smart recommendations.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 text-sm font-semibold">Your stats</div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Input label="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            <Input
              label="Height (cm)"
              type="number"
              value={form.heightCm}
              onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
            />
            <Input
              label="Weight (kg)"
              type="number"
              value={form.weightKg}
              onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
            />
            <Select
              label="Gender"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              options={[
                { value: "male", label: "Male" },
                { value: "female", label: "Female" },
                { value: "other", label: "Other" },
              ]}
            />
            <Select
              label="Fitness goal"
              value={form.fitnessGoal}
              onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
              options={[
                { value: "lose", label: "Lose fat" },
                { value: "maintain", label: "Maintain" },
                { value: "gain", label: "Gain muscle" },
              ]}
            />
            <Select
              label="Activity level"
              value={form.activityLevel}
              onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
              options={[
                { value: "sedentary", label: "Sedentary" },
                { value: "light", label: "Light" },
                { value: "moderate", label: "Moderate" },
                { value: "active", label: "Active" },
              ]}
            />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button onClick={save}>Save profile</Button>
            {status ? <div className="text-sm text-slate-300">{status}</div> : null}
          </div>
        </Card>

        <Card>
          <div className="text-sm font-semibold">Computed</div>
          <div className="mt-3 space-y-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-3">
              <div className="text-xs text-slate-300">BMI</div>
              <div className="mt-1 text-2xl font-bold">{computed.bmi ?? "—"}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-3">
              <div className="text-xs text-slate-300">Recommended daily calories</div>
              <div className="mt-1 text-2xl font-bold">{computed.recommendedDailyCalories ?? "—"}</div>
              <div className="mt-1 text-xs text-slate-400">Used for goal-aware insights and week targets.</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

