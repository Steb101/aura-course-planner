// src/utils/logic.js
import { DAY_FULL } from "../data/catalog.js";

export const toMin = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export const fmt = (mins) => {
  let h = Math.floor(mins / 60);
  const m = mins % 60;
  const ap = h >= 12 ? "PM" : "AM";
  let hh = h % 12;
  if (hh === 0) hh = 12;
  return `${hh}:${m.toString().padStart(2, "0")} ${ap}`;
};

// Prerequisite status for a course given the set of completed course codes.
export function prereqStatus(course, completedSet) {
  if (!course.prereqs.length) return { kind: "none", missing: [] };
  const missing = course.prereqs.filter((p) => !completedSet.has(p));
  return missing.length ? { kind: "missing", missing } : { kind: "met", missing: [] };
}

// Does `course` conflict (same day + overlapping time) with any scheduled course?
export function findConflict(course, scheduledCourses) {
  for (const sec of course.sections) {
    const aStart = toMin(sec.start);
    const aEnd = toMin(sec.end);
    for (const other of scheduledCourses) {
      if (other.code === course.code) continue;
      for (const osec of other.sections) {
        const sharedDay = sec.days.some((d) => osec.days.includes(d));
        if (!sharedDay) continue;
        const bStart = toMin(osec.start);
        const bEnd = toMin(osec.end);
        if (aStart < bEnd && bStart < aEnd) {
          const day = sec.days.find((d) => osec.days.includes(d));
          return { with: other.code, day };
        }
      }
    }
  }
  return null;
}

// Vibe Check engine: 0-100 (100 = lowest stress), a level, factors, message.
export function computeVibe(scheduledCourses) {
  if (!scheduledCourses.length) {
    return { score: 100, level: "low", factors: [], empty: true };
  }
  let score = 100;
  const factors = [];
  const units = scheduledCourses.reduce((s, c) => s + c.units, 0);

  if (units > 16) {
    score -= Math.min(30, (units - 16) * 3);
    factors.push({ sev: "high", text: `Heavy unit load: ${units} units (above the 16-unit comfort line).` });
  } else {
    factors.push({ sev: "low", text: `Balanced unit load: ${units} units.` });
  }

  const heavy = scheduledCourses.filter((c) => c.workload === "heavy");
  if (heavy.length) {
    score -= heavy.length * 8;
    factors.push({ sev: heavy.length >= 2 ? "high" : "medium", text: `${heavy.length} heavy-workload course${heavy.length > 1 ? "s" : ""}: ${heavy.map((c) => c.code).join(", ")}.` });
  }

  const hard = scheduledCourses.filter((c) => c.grader === "hard");
  if (hard.length) {
    score -= hard.length * 6;
    factors.push({ sev: "medium", text: `${hard.length} hard-grader course${hard.length > 1 ? "s" : ""}: ${hard.map((c) => c.code).join(", ")}.` });
  }

  const early = scheduledCourses.filter((c) => c.sections.some((s) => toMin(s.start) < 9 * 60));
  if (early.length) {
    score -= early.length * 4;
    factors.push({ sev: "medium", text: `${early.length} early-morning class${early.length > 1 ? "es" : ""} (before 9:00 AM).` });
  }

  // back-to-back sessions on the same day (no gap), and busiest day
  const byDay = {};
  scheduledCourses.forEach((c) =>
    c.sections.forEach((s) =>
      s.days.forEach((d) => {
        (byDay[d] = byDay[d] || []).push([toMin(s.start), toMin(s.end), c.code]);
      })
    )
  );
  let b2b = 0;
  Object.values(byDay).forEach((list) => {
    list.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < list.length; i++) {
      if (list[i][0] - list[i - 1][1] <= 10 && list[i][2] !== list[i - 1][2]) b2b++;
    }
  });
  if (b2b) {
    score -= b2b * 4;
    factors.push({ sev: "medium", text: `${b2b} back-to-back class pair${b2b > 1 ? "s" : ""} with little or no break.` });
  }
  let maxDay = 0, maxDayName = "";
  Object.entries(byDay).forEach(([d, list]) => {
    if (list.length > maxDay) { maxDay = list.length; maxDayName = d; }
  });
  if (maxDay >= 3) {
    score -= 5;
    factors.push({ sev: "medium", text: `${maxDay} sessions stacked on ${DAY_FULL[maxDayName] || maxDayName}.` });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const level = score >= 80 ? "low" : score >= 50 ? "medium" : "high";
  return { score, level, factors, units, empty: false };
}
