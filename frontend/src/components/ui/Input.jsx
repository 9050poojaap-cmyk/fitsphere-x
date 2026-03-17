import React from "react";

export default function Input({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label ? (
        <div className="mb-1.5 text-xs font-semibold tracking-wide text-slate-200/90">{label}</div>
      ) : null}
      <input
        className={[
          "w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2.5 text-sm text-slate-100",
          "outline-none placeholder:text-slate-400",
          "transition-all duration-300",
          "focus:border-indigo-400/60 focus:bg-slate-950/60 focus:ring-2 focus:ring-indigo-400/20",
          className,
        ].join(" ")}
        {...props}
      />
    </label>
  );
}

