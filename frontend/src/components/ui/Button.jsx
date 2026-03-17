import React from "react";

export default function Button({ children, className = "", variant = "primary", ...props }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold";
  const motion =
    "transition-all duration-300 will-change-transform disabled:opacity-60 disabled:cursor-not-allowed active:translate-y-px";
  const styles =
    variant === "ghost"
      ? "border border-white/10 bg-white/5 text-slate-100 hover:border-white/20 hover:bg-white/10"
      : "fx-gradient-anim bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/10 hover:shadow-fuchsia-500/20 hover:brightness-110";
  const focus = "focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:ring-offset-0";
  return (
    <button className={`${base} ${motion} ${styles} ${focus} ${className}`} {...props}>
      {children}
    </button>
  );
}

