// src/components/Discovery.jsx
import { useState, useMemo, useEffect } from "react";
import { CATALOG } from "../data/catalog.js";
import CourseCard from "./CourseCard.jsx";

export default function Discovery({ completedSet, scheduledCodes, onAdd, onRemove, presetSearch }) {
  const [q, setQ] = useState(presetSearch || "");
  const [dept, setDept] = useState("All");
  const [ge, setGe] = useState("All");

  useEffect(() => {
    if (presetSearch !== undefined && presetSearch !== null) setQ(presetSearch);
  }, [presetSearch]);

  const depts = useMemo(() => ["All", ...Array.from(new Set(CATALOG.map((c) => c.dept)))], []);
  const ges = useMemo(() => ["All", ...Array.from(new Set(CATALOG.flatMap((c) => c.ge)))], []);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CATALOG.filter((c) => {
      const matchQ =
        !term ||
        c.code.toLowerCase().includes(term) ||
        c.title.toLowerCase().includes(term) ||
        c.instructor.toLowerCase().includes(term) ||
        c.dept.toLowerCase().includes(term);
      const matchDept = dept === "All" || c.dept === dept;
      const matchGe = ge === "All" || c.ge.includes(ge);
      return matchQ && matchDept && matchGe;
    });
  }, [q, dept, ge]);

  return (
    <div>
      <div className="searchbar">
        <span aria-hidden="true">🔍</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, code, professor, or department..."
          aria-label="Search courses"
        />
        {q && (
          <button onClick={() => setQ("")} aria-label="Clear search" style={{ color: "#64748b", fontSize: 18 }}>
            ×
          </button>
        )}
      </div>

      <div className="filters">
        <span className="lbl">Filters:</span>
        <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department">
          {depts.map((d) => <option key={d} value={d}>{d === "All" ? "All Departments" : d}</option>)}
        </select>
        <select value={ge} onChange={(e) => setGe(e.target.value)} aria-label="Filter by GE category">
          {ges.map((g) => <option key={g} value={g}>{g === "All" ? "All GE Categories" : g}</option>)}
        </select>
      </div>

      <div className="section-head">
        <h2>📖 All Courses</h2>
        <span className="result-count">{results.length} course{results.length !== 1 ? "s" : ""} found</span>
      </div>

      {results.length === 0 ? (
        <div className="empty">
          <div className="em">🔎</div>
          <h3>No courses match your search</h3>
          <p>Try a different keyword, department, or GE category.</p>
        </div>
      ) : (
        <div className="grid">
          {results.map((c) => (
            <CourseCard
              key={c.code}
              course={c}
              completedSet={completedSet}
              scheduledCodes={scheduledCodes}
              onAdd={onAdd}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
