// src/components/Recommended.jsx
import { useMemo } from "react";
import { CATALOG, REQUIREMENTS, DEGREE_TOTAL, courseByCode } from "../data/catalog.js";
import { prereqStatus } from "../utils/logic.js";

export default function Recommended({ completedSet, scheduledCodes, goDiscover }) {
  const completedCredits = useMemo(
    () => Array.from(completedSet).reduce((s, code) => { const c = courseByCode(code); return s + (c ? c.units : 0); }, 0),
    [completedSet]
  );

  const reqProgress = REQUIREMENTS.map((r) => {
    const done = CATALOG.filter((c) => completedSet.has(c.code) && c.reqCats.includes(r.key)).reduce((s, c) => s + c.units, 0);
    return { ...r, done };
  });

  const completedList = Array.from(completedSet).map(courseByCode).filter(Boolean);

  const recs = useMemo(() => {
    return CATALOG.filter((c) => {
      if (completedSet.has(c.code) || scheduledCodes.includes(c.code)) return false;
      if (!c.reqCats.length) return false;
      return prereqStatus(c, completedSet).kind !== "missing";
    }).slice(0, 4);
  }, [completedSet, scheduledCodes]);

  const remaining = DEGREE_TOTAL - completedCredits;
  const pct = Math.round((completedCredits / DEGREE_TOTAL) * 100);

  return (
    <div className="panel">
      <div className="panel-head">
        <span aria-hidden="true">🎓</span>
        <h2>Graduation Progress</h2>
        <span className="chip">Computer Science</span>
      </div>

      <div className="progress-row"><span>Overall Progress</span><b>{completedCredits} / {DEGREE_TOTAL} credits</b></div>
      <div className="bar"><span style={{ width: pct + "%" }}></span></div>
      <div className="sub">Year 2 of 4 · {pct}% complete</div>

      {reqProgress.map((r) => {
        const p = Math.round((r.done / r.target) * 100);
        return (
          <div className="req" key={r.key}>
            <div className="line"><b>{r.key}</b><span className="cr">{r.done}/{r.target} cr</span></div>
            <div className="bar"><span style={{ width: p + "%" }}></span></div>
          </div>
        );
      })}

      <div className="rec-label">✓ Completed courses</div>
      <div className="chips">
        {completedList.map((c) => <span key={c.code} className="done-chip">✓ {c.code}</span>)}
      </div>

      <div className="rec-label">★ Recommended next</div>
      {recs.length === 0 ? (
        <p className="sub">You've added or completed all currently-eligible recommended courses. Great work!</p>
      ) : (
        recs.map((c) => (
          <div className="rec" key={c.code}>
            <div>
              <div className="ttl">{c.code} <span className="pill cr" style={{ marginLeft: 6 }}>{c.units} cr</span></div>
              <div className="sub2">{c.title}</div>
            </div>
            <button className="view" onClick={() => goDiscover(c.code)} aria-label={`View ${c.code} in Course Discovery`}>View</button>
          </div>
        ))
      )}

      <div className="stats">
        <div className="s"><b style={{ color: "#2563eb" }}>{completedList.length}</b><span>Completed</span></div>
        <div className="s"><b style={{ color: "#7a5c1e" }}>{completedCredits}</b><span>Credits</span></div>
        <div className="s"><b>{remaining}</b><span>Remaining</span></div>
      </div>
    </div>
  );
}
