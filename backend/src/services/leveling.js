const THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250];

export function levelForXp(xp) {
  const v = Math.max(0, Number(xp) || 0);
  let lvl = 1;
  for (let i = 1; i < THRESHOLDS.length; i++) {
    if (v >= THRESHOLDS[i]) lvl = i + 1;
  }
  if (v >= THRESHOLDS[THRESHOLDS.length - 1]) {
    // continue growth after table with gentle quadratic-ish curve
    // last defined level = THRESHOLDS.length + 0
    const baseLevel = THRESHOLDS.length + 1;
    const extra = v - THRESHOLDS[THRESHOLDS.length - 1];
    lvl = baseLevel + Math.floor(extra / 700);
  }
  return lvl;
}

export function xpProgressToNextLevel(xp) {
  const v = Math.max(0, Number(xp) || 0);
  const lvl = levelForXp(v);

  const currentThreshold = lvl <= 1 ? 0 : THRESHOLDS[Math.min(lvl - 2, THRESHOLDS.length - 1)];
  const nextThreshold =
    lvl - 1 < THRESHOLDS.length ? THRESHOLDS[lvl - 1] : currentThreshold + 700;

  const into = v - currentThreshold;
  const span = Math.max(1, nextThreshold - currentThreshold);
  const pct = Math.max(0, Math.min(1, into / span));

  return { level: lvl, currentXp: v, currentThreshold, nextThreshold, percent: pct };
}

