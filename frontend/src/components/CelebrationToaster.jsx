import React from "react";
import { FaHeart, FaTrophy } from "react-icons/fa";
import { useCelebration } from "../context/CelebrationContext.jsx";

function Icon({ name }) {
  const base =
    "grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/6 text-slate-100 shadow-lg";
  if (name === "heart") {
    return (
      <div className={`${base} shadow-rose-500/20`}>
        <div className="pointer-events-none absolute" />
        <FaHeart className="text-rose-300" />
      </div>
    );
  }
  return (
    <div className={`${base} shadow-fuchsia-500/20`}>
      <FaTrophy className="text-fuchsia-200" />
    </div>
  );
}

export default function CelebrationToaster() {
  const { items } = useCelebration();

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[9999] space-y-3 md:right-6 md:top-6">
      {items.map((t) => (
        <div
          key={t.id}
          className={[
            "fx-toast pointer-events-none relative w-[320px] max-w-[85vw] overflow-hidden rounded-2xl",
            "border border-white/10 bg-slate-950/55 shadow-[0_18px_60px_rgba(0,0,0,.55)] backdrop-blur",
          ].join(" ")}
        >
          <div className="pointer-events-none absolute inset-0 opacity-60">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-500/35 via-purple-500/25 to-fuchsia-500/15 blur-3xl" />
          </div>

          <div className="relative flex items-start gap-3 p-4">
            <div className="relative fx-toast-icon">
              <Icon name={t.icon} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold tracking-tight text-slate-100">
                {t.title}
              </div>
              {t.subtitle ? <div className="mt-1 text-sm text-slate-300">{t.subtitle}</div> : null}
              {typeof t.xp === "number" ? (
                <div className="mt-2 inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-200">
                  +{t.xp} XP
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

