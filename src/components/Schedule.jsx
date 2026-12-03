// src/components/Schedule.jsx
import { useState, useMemo, useCallback } from "react";
import { DAYS, DAY_FULL, CAL_START, CAL_END, HOUR_PX, COURSE_COLORS } from "../data/catalog.js";
import { toMin, fmt, computeVibe } from "../utils/logic.js";

export default function Schedule({ scheduledCourses, onRemove }) {
  const [showVibe, setShowVibe] = useState(false);

  const colorOf = useCallback(
    (code) => {
      const idx = scheduledCourses.findIndex((c) => c.code === code);
      return COURSE_COLORS[idx % COURSE_COLORS.length];
    },
    [scheduledCourses]
  );

  const eventsByDay = useMemo(() => {
    const map = {};
    DAYS.forEach((d) => (map[d] = []));
    scheduledCourses.forEach((c) =>
      c.sections.forEach((s) => {
        s.days.forEach((d) => {
          if (map[d]) map[d].push({ code: c.code, type: s.type, label: s.label, start: toMin(s.start), end: toMin(s.end), color: colorOf(c.code) });
        });
      })
    );
    return map;
  }, [scheduledCourses, colorOf]);

  const hours = [];
  for (let m = CAL_START; m < CAL_END; m += 60) hours.push(m);

  const vibe = useMemo(() => computeVibe(scheduledCourses), [scheduledCourses]);

  return (
    <div>
      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-head">
          <span aria-hidden="true">🗓️</span>
          <h2>Weekly Schedule</h2>
          <span className="chip">{scheduledCourses.length} course{scheduledCourses.length !== 1 ? "s" : ""}</span>
        </div>

        {scheduledCourses.length === 0 ? (
          <div className="empty">
            <div className="em">📅</div>
            <h3>Your schedule is empty</h3>
            <p>Add courses from the Course Discovery tab to see them here.</p>
          </div>
        ) : (
          <>
            <div className="cal">
              <table>
                <thead>
                  <tr>
                    <th className="time-col">Time</th>
                    {DAYS.map((d) => <th key={d} scope="col">{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {hours.map((h) => (
                    <tr key={h}>
                      <td className="time-col">{fmt(h)}</td>
                      {DAYS.map((d) => (
                        <td key={d}>
                          {h === CAL_START &&
                            eventsByDay[d].map((ev, i) => {
                              const top = ((ev.start - CAL_START) / 60) * HOUR_PX;
                              const height = ((ev.end - ev.start) / 60) * HOUR_PX - 4;
                              return (
                                <div key={i} className="ev" style={{ top: top + "px", height: height + "px", background: ev.color }}>
                                  <b>{ev.code}</b>
                                  {ev.type} · {ev.label}
                                  <br />
                                  {fmt(ev.start)}–{fmt(ev.end)}
                                </div>
                              );
                            })}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="legend">
              {scheduledCourses.map((c) => (
                <span className="li" key={c.code}>
                  <span className="sw" style={{ background: colorOf(c.code) }}></span>
                  {c.code}
                  <button className="rm" onClick={() => onRemove(c.code)} aria-label={`Remove ${c.code}`}>remove</button>
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Vibe Check */}
      <div className="panel">
        <div className="crumb">My Schedule › Vibe Check</div>
        <button className="vibe-btn" onClick={() => setShowVibe((v) => !v)} aria-expanded={showVibe}>
          ✨ Vibe Check
        </button>
        {showVibe &&
          (vibe.empty ? (
            <div className="empty">
              <div className="em">✨</div>
              <h3>Nothing to analyze yet</h3>
              <p>Add a few courses and run Vibe Check to see your workload balance.</p>
            </div>
          ) : (
            <>
              <div className={"vibe-result " + vibe.level}>
                <div className="ic">{vibe.level === "low" ? "✓" : vibe.level === "medium" ? "!" : "⚠"}</div>
                <div>
                  <h3>{vibe.level === "low" ? "Low Stress" : vibe.level === "medium" ? "Moderate Stress" : "High Stress"}</h3>
                  <p>Score: {vibe.score}/100 · {vibe.units} units</p>
                </div>
              </div>
              <div className="score-bar">
                <div className="row"><span>Stress Score</span><b>{vibe.score}%</b></div>
                <div className="bar"><span className={vibe.level} style={{ width: vibe.score + "%" }}></span></div>
              </div>
              {vibe.level === "low" && vibe.factors.every((f) => f.sev === "low") ? (
                <div className="ok-msg">
                  <div className="big">✓</div>
                  <p>Your schedule looks great! No issues detected.</p>
                </div>
              ) : (
                <div className="factors">
                  <h4>What's affecting your score</h4>
                  {vibe.factors.map((f, i) => (
                    <div className="factor" key={i}>
                      <span className="dot" style={{ background: f.sev === "high" ? "#dc2626" : f.sev === "medium" ? "#eab308" : "#16a34a" }}></span>
                      {f.text}
                    </div>
                  ))}
                  {vibe.level !== "low" && (
                    <p className="sub" style={{ marginTop: 12 }}>
                      Tip: consider moving one heavy course to a later quarter, or balancing a hard-grader course with a lighter elective.
                    </p>
                  )}
                </div>
              )}
            </>
          ))}
      </div>
    </div>
  );
}
