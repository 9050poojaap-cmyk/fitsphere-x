import { Streak } from "../models/Streak.js";
import { daysBetweenUtc, toDateOnlyKey } from "../utils/date.js";

function monthStartUtc(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}
function nextMonthStartUtc(d) {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  return new Date(Date.UTC(y, m + 1, 1));
}

async function refreshMonthlyFreeze(streakDoc, now) {
  const currentMonthStart = monthStartUtc(now);
  if (!streakDoc.freezeAvailableAt) {
    streakDoc.freezeAvailableAt = nextMonthStartUtc(currentMonthStart);
    streakDoc.freezesRemaining = 1;
    return;
  }
  if (now >= streakDoc.freezeAvailableAt) {
    streakDoc.freezesRemaining = 1;
    streakDoc.freezeAvailableAt = nextMonthStartUtc(now);
  }
}

export async function applyStreakActivity(userId, occurredAt = new Date()) {
  const now = new Date(occurredAt);
  const todayKey = toDateOnlyKey(now);

  const streak = (await Streak.findOne({ userId })) || new Streak({ userId });
  await refreshMonthlyFreeze(streak, now);

  if (!streak.lastActiveDateKey) {
    streak.current = 1;
    streak.longest = Math.max(streak.longest || 0, 1);
    streak.lastActiveDateKey = todayKey;
    await streak.save();
    return { streak, changed: true, usedFreeze: false };
  }

  if (streak.lastActiveDateKey === todayKey) {
    await streak.save();
    return { streak, changed: false, usedFreeze: false };
  }

  const last = new Date(`${streak.lastActiveDateKey}T00:00:00.000Z`);
  const gap = daysBetweenUtc(last, now);

  let usedFreeze = false;
  if (gap === 1) {
    streak.current = (streak.current || 0) + 1;
  } else if (gap === 2 && (streak.freezesRemaining || 0) > 0) {
    // missed one day; consume freeze to preserve streak
    streak.freezesRemaining = 0;
    usedFreeze = true;
    streak.current = (streak.current || 0) + 1;
  } else {
    streak.current = 1;
  }

  streak.longest = Math.max(streak.longest || 0, streak.current || 0);
  streak.lastActiveDateKey = todayKey;
  await streak.save();
  return { streak, changed: true, usedFreeze };
}

