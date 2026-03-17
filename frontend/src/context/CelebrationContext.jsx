import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const CelebrationContext = createContext(null);

function safePlaySuccessSound() {
  try {
    const audio = new Audio("/sounds/success.mp3");
    audio.volume = 0.35;
    // Best-effort: browsers may block autoplay until user gesture.
    audio.play().catch(() => {});
  } catch {
    // ignore
  }
}

export function CelebrationProvider({ children }) {
  const [items, setItems] = useState([]);
  const seq = useRef(0);

  const celebrate = useCallback(({ xp, title, subtitle, variant = "success", icon = "trophy" }) => {
    safePlaySuccessSound();

    const id = `${Date.now()}_${seq.current++}`;
    const item = {
      id,
      xp,
      title: title || (typeof xp === "number" ? `+${xp} XP 🎉` : "Nice! 🎉"),
      subtitle: subtitle || null,
      variant,
      icon,
      createdAt: Date.now(),
    };

    setItems((prev) => [item, ...prev].slice(0, 4));

    window.setTimeout(() => {
      setItems((prev) => prev.filter((x) => x.id !== id));
    }, 2200);
  }, []);

  const value = useMemo(() => ({ celebrate, items }), [celebrate, items]);
  return <CelebrationContext.Provider value={value}>{children}</CelebrationContext.Provider>;
}

export function useCelebration() {
  const ctx = useContext(CelebrationContext);
  if (!ctx) throw new Error("useCelebration must be used within CelebrationProvider");
  return ctx;
}

