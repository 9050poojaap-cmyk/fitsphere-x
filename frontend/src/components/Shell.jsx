import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaBolt,
  FaChartLine,
  FaDumbbell,
  FaFire,
  FaLeaf,
  FaRegUserCircle,
  FaRunning,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTasks,
  FaTimes,
  FaBars,
  FaHeart,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const nav = [
  { to: "/app", label: "Dashboard", icon: FaTachometerAlt, end: true },
  { to: "/app/profile", label: "Health Profile", icon: FaRegUserCircle },
  { to: "/app/workouts", label: "Workout Tracker", icon: FaDumbbell },
  { to: "/app/diet", label: "Diet Tracker", icon: FaLeaf },
  { to: "/app/analytics", label: "Progress Analytics", icon: FaChartLine },
  { to: "/app/missions", label: "Missions", icon: FaTasks },
];

function NavItem({ to, icon: Icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        [
          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold",
          "transition-all duration-300",
          isActive
            ? "bg-white/10 text-white ring-1 ring-inset ring-white/10"
            : "text-slate-300 hover:bg-white/6 hover:text-white",
        ].join(" ")
      }
    >
      <Icon className="text-base opacity-95" />
      <span>{label}</span>
      <span className="ml-auto h-2 w-2 rounded-full bg-indigo-400/0 transition group-[.active]:bg-indigo-400/90" />
    </NavLink>
  );
}

export default function Shell({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const userEmail = user?.email || "—";
  const userInitials = useMemo(() => {
    const name = (user?.name || user?.email || "FX").trim();
    const parts = name.split(/\s+/).filter(Boolean);
    const a = (parts[0]?.[0] || "F").toUpperCase();
    const b = (parts[1]?.[0] || parts[0]?.[1] || "X").toUpperCase();
    return `${a}${b}`;
  }, [user]);

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 fx-grid opacity-40" />

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/40 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
          >
            <FaBars />
            Menu
          </button>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 font-black">
              {userInitials}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar (fixed on desktop) */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 bg-slate-950/35 backdrop-blur-xl",
          "transition-transform duration-300 md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        ].join(" ")}
      >
        <div className="flex h-full flex-col p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 shadow-lg shadow-fuchsia-500/15">
                <FaBolt className="text-white" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-extrabold tracking-wide">FitSphere X</div>
                <div className="text-xs text-slate-300">Adaptive Fitness Intelligence</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 md:hidden"
              aria-label="Close menu"
            >
              <FaTimes />
            </button>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/8 font-black text-slate-100">
                {userInitials}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-200">Signed in</div>
                <div className="truncate text-xs text-slate-300">{userEmail}</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2 text-center text-slate-200">
                <FaFire className="mx-auto mb-1 opacity-90" />
                Streak
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2 text-center text-slate-200">
                <FaRunning className="mx-auto mb-1 opacity-90" />
                Discipline
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2 text-center text-slate-200">
                <FaBolt className="mx-auto mb-1 opacity-90" />
                XP
              </div>
            </div>
          </div>

          <nav className="mt-4 flex-1 space-y-1">
            {nav.map((n) => (
              <NavItem key={n.to} {...n} />
            ))}
          </nav>

          <button
            onClick={logout}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold text-slate-100 transition-all duration-300 hover:bg-white/10"
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </aside>

      {/* Desktop top navbar + content */}
      <div className="md:pl-72">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/30 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-wide text-slate-100">FitSphere X</div>
              <div className="flex items-center gap-1.5 truncate text-xs text-slate-300/80">
                <span>Built with</span>
                <FaHeart className="text-rose-300/90" aria-hidden="true" />
                <span>for your body</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 md:flex">
                <FaRegUserCircle className="opacity-90" />
                <span className="truncate">{userEmail}</span>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
              >
                <FaSignOutAlt />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
          <div className="fx-fade-up">{children}</div>
        </main>
      </div>

      {/* Mobile overlay */}
      {open ? (
        <button
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close overlay"
        />
      ) : null}
    </div>
  );
}

