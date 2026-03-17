import React from "react";

export default function Card({ children, className = "" }) {
  return (
    <div
      className={[
        "group relative rounded-2xl border border-white/10 bg-white/5 p-5 shadow-soft backdrop-blur",
        "transition-all duration-300 will-change-transform",
        "hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/7 hover:shadow-[0_18px_50px_rgba(0,0,0,.35)]",
        className,
      ].join(" ")}
    >
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5" />
      {children}
    </div>
  );
}

