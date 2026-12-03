// src/App.jsx
import { useState, useMemo, useEffect, useCallback } from "react";
import { COMPLETED, courseByCode, DAY_FULL } from "./data/catalog.js";
import { prereqStatus, findConflict } from "./utils/logic.js";
import Header from "./components/Header.jsx";
import Tabs from "./components/Tabs.jsx";
import Discovery from "./components/Discovery.jsx";
import Recommended from "./components/Recommended.jsx";
import Schedule from "./components/Schedule.jsx";

export default function App() {
  const completedSet = useMemo(() => new Set(COMPLETED), []);
  const [tab, setTab] = useState("discovery");
  const [presetSearch, setPresetSearch] = useState(undefined);
  const [toasts, setToasts] = useState([]);

  const [scheduled, setScheduled] = useState(() => {
    try {
      const s = window.localStorage.getItem("aura.schedule");
      if (s) return JSON.parse(s);
    } catch (e) { /* ignore */ }
    return [];
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("aura.schedule", JSON.stringify(scheduled));
    } catch (e) { /* ignore */ }
  }, [scheduled]);

  const scheduledCourses = useMemo(() => scheduled.map(courseByCode).filter(Boolean), [scheduled]);

  const pushToast = useCallback((text, kind = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const addCourse = useCallback(
    (course) => {
      const pr = prereqStatus(course, completedSet);
      if (pr.kind === "missing") {
        pushToast(`Cannot add ${course.code}: missing ${pr.missing.join(", ")}.`, "err");
        return;
      }
      if (scheduled.includes(course.code)) {
        pushToast(`${course.code} is already in your schedule.`, "err");
        return;
      }
      const conflict = findConflict(course, scheduledCourses);
      if (conflict) {
        pushToast(`Time conflict: ${course.code} overlaps ${conflict.with} on ${DAY_FULL[conflict.day] || conflict.day}.`, "err");
        return;
      }
      setScheduled((s) => [...s, course.code]);
      pushToast(`Added ${course.code} — ${course.title}.`, "ok");
    },
    [completedSet, scheduled, scheduledCourses, pushToast]
  );

  const removeCourse = useCallback(
    (code) => {
      setScheduled((s) => s.filter((c) => c !== code));
      pushToast(`Removed ${code} from your schedule.`, "ok");
    },
    [pushToast]
  );

  const goDiscover = useCallback((code) => {
    setPresetSearch(code);
    setTab("discovery");
  }, []);

  return (
    <>
      <Header />
      <div className="wrap">
        <Tabs
          tab={tab}
          setTab={setTab}
          scheduledCount={scheduled.length}
          onLeaveDiscovery={() => setPresetSearch(undefined)}
        />

        {tab === "discovery" && (
          <Discovery
            completedSet={completedSet}
            scheduledCodes={scheduled}
            onAdd={addCourse}
            onRemove={removeCourse}
            presetSearch={presetSearch}
          />
        )}
        {tab === "recommended" && (
          <Recommended completedSet={completedSet} scheduledCodes={scheduled} goDiscover={goDiscover} />
        )}
        {tab === "schedule" && <Schedule scheduledCourses={scheduledCourses} onRemove={removeCourse} />}
      </div>

      <div className="toast-wrap" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={"toast " + t.kind}>{t.text}</div>
        ))}
      </div>
    </>
  );
}
