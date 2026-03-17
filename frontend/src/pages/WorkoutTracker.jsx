import React, { useEffect, useState } from "react";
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

export default function WorkoutTracker() {
  const { celebrate } = useCelebration();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    workoutType: "Strength",
    durationMin: 45,
    intensityLevel: "medium",
    notes: "",
    date: new Date().toISOString().slice(0, 10),
  });
  const [status, setStatus] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [edit, setEdit] = useState({});

  async function load() {
    const { data } = await api.get("/api/workouts");
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function addWorkout() {
    setStatus("Saving...");
    try {
      const { data } = await api.post("/api/workouts", {
        ...form,
        durationMin: Number(form.durationMin),
        date: new Date(`${form.date}T12:00:00.000Z`).toISOString(),
      });

      celebrate({
        xp: 20,
        title: "+20 XP 🎉",
        subtitle: "Workout logged. Streak and missions updated.",
        icon: "trophy",
      });

      if (data?.gamification?.missionDelta?.completedMissionIds?.length) {
        celebrate({
          xp: 25,
          title: "Mission completed 🎯",
          subtitle: "Bonus XP awarded. Keep going.",
          icon: "heart",
        });
      }

      setStatus("Logged (+XP, streak, missions updated)");
      await load();
      setTimeout(() => setStatus(""), 1400);
    } catch (e) {
      setStatus(e?.response?.data?.message || "Failed to log workout");
    }
  }

  async function remove(id) {
    await api.delete(`/api/workouts/${id}`);
    await load();
  }

  function startEdit(w) {
    setEditingId(w._id);
    setEdit({
      workoutType: w.workoutType,
      durationMin: w.durationMin,
      intensityLevel: w.intensityLevel,
      caloriesBurned: w.caloriesBurned ?? "",
      notes: w.notes ?? "",
      date: new Date(w.date).toISOString().slice(0, 10),
    });
  }

  async function saveEdit() {
    await api.put(`/api/workouts/${editingId}`, {
      ...edit,
      durationMin: edit.durationMin ? Number(edit.durationMin) : undefined,
      caloriesBurned: edit.caloriesBurned === "" ? undefined : Number(edit.caloriesBurned),
      date: edit.date ? new Date(`${edit.date}T12:00:00.000Z`).toISOString() : undefined,
    });
    setEditingId(null);
    setEdit({});
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-300">Training</div>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Workout Tracker</h2>
        <p className="mt-1 text-sm text-slate-300">Every workout fuels XP, streaks, achievements, and adaptive missions.</p>
      </div>

      <Card>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">Log workout</div>
            <div className="mt-1 text-xs text-slate-300">Calories are estimated automatically if omitted.</div>
          </div>
          <div className="text-xs text-slate-300">{status}</div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <Input label="Workout type" value={form.workoutType} onChange={(e) => setForm({ ...form, workoutType: e.target.value })} />
          <Input
            label="Duration (min)"
            type="number"
            value={form.durationMin}
            onChange={(e) => setForm({ ...form, durationMin: e.target.value })}
          />
          <Select
            label="Intensity"
            value={form.intensityLevel}
            onChange={(e) => setForm({ ...form, intensityLevel: e.target.value })}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <div className="flex items-end">
            <Button className="w-full" onClick={addWorkout}>
              Log (+20 XP)
            </Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <Input label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional" />
          <div className="hidden md:block" />
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-semibold">History</div>
          <div className="text-xs text-slate-300">Last 200 entries</div>
        </div>

        <div className="space-y-3">
          {items.length ? (
            items.map((w) => (
              <div key={w._id} className="rounded-2xl border border-white/10 bg-white/5 p-4 transition-all duration-300 hover:bg-white/7">
                {editingId === w._id ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
                    <Input label="Type" value={edit.workoutType} onChange={(e) => setEdit({ ...edit, workoutType: e.target.value })} />
                    <Input
                      label="Duration"
                      type="number"
                      value={edit.durationMin}
                      onChange={(e) => setEdit({ ...edit, durationMin: e.target.value })}
                    />
                    <Select
                      label="Intensity"
                      value={edit.intensityLevel}
                      onChange={(e) => setEdit({ ...edit, intensityLevel: e.target.value })}
                      options={[
                        { value: "low", label: "Low" },
                        { value: "medium", label: "Medium" },
                        { value: "high", label: "High" },
                      ]}
                    />
                    <Input
                      label="Calories"
                      type="number"
                      value={edit.caloriesBurned}
                      onChange={(e) => setEdit({ ...edit, caloriesBurned: e.target.value })}
                    />
                    <Input label="Date" type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} />
                    <div className="flex items-end gap-2">
                      <Button onClick={saveEdit}>Save</Button>
                      <Button variant="ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                    <div className="md:col-span-2 lg:col-span-6">
                      <Input label="Notes" value={edit.notes} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="text-sm font-semibold">
                        {w.workoutType} • {w.durationMin} min
                      </div>
                      <div className="text-xs text-slate-300">
                        {formatDate(w.date)} • {w.intensityLevel} • {w.caloriesBurned || 0} kcal
                      </div>
                      {w.notes ? <div className="mt-2 text-sm text-slate-200/90">{w.notes}</div> : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" onClick={() => startEdit(w)}>
                        Edit
                      </Button>
                      <Button variant="ghost" onClick={() => remove(w._id)} className="border-red-500/30 hover:bg-red-500/10">
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="py-6 text-sm text-slate-300">No workouts yet. Log one to start building your streak.</div>
          )}
        </div>
      </Card>
    </div>
  );
}

