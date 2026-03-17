import React from "react";

export default function ProgressBar({ value = 0, labelLeft, labelRight }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
        <span>{labelLeft}</span>
        <span>{labelRight}</span>
      </div>
      <div className="h-3.5 overflow-hidden rounded-full bg-white/5 ring-1 ring-inset ring-white/10">
        <div
          className="fx-gradient-anim h-3.5 rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

