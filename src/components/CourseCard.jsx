// src/components/CourseCard.jsx
import { prereqStatus, toMin, fmt } from "../utils/logic.js";
import VibePill from "./VibePill.jsx";

export default function CourseCard({ course, completedSet, scheduledCodes, onAdd, onRemove }) {
  const isCompleted = completedSet.has(course.code);
  const isScheduled = scheduledCodes.includes(course.code);
  const pr = prereqStatus(course, completedSet);
  const seatsFull = course.seats[0] >= course.seats[1];

  let statusPill = null;
  if (isCompleted) statusPill = <span className="pill completed">Completed</span>;
  else if (pr.kind === "met") statusPill = <span className="pill met">Prereqs met</span>;
  else if (pr.kind === "missing") statusPill = <span className="pill missing">Missing prereq</span>;

  // Button logic — every scenario covered.
  let btn;
  let note = null;
  if (isCompleted) {
    btn = <button className="btn-add disabled" disabled aria-disabled="true">✓ Already completed</button>;
  } else if (isScheduled) {
    btn = (
      <button className="btn-add remove" onClick={() => onRemove(course.code)} aria-label={`Remove ${course.code} from schedule`}>
        Remove from schedule
      </button>
    );
  } else if (pr.kind === "missing") {
    btn = <button className="btn-add disabled" disabled aria-disabled="true">+ Add Course</button>;
    note = <div className="blocked-note">Complete {pr.missing.join(", ")} first</div>;
  } else if (seatsFull) {
    btn = (
      <button className="btn-add add" onClick={() => onAdd(course)} aria-label={`Join waitlist for ${course.code}`}>
        + Join Waitlist (full)
      </button>
    );
  } else {
    btn = (
      <button className="btn-add add" onClick={() => onAdd(course)} aria-label={`Add ${course.code} to schedule`}>
        + Add Course
      </button>
    );
  }

  const primarySec = course.sections[0];
  const meetText = `${primarySec.days.join(", ")} · ${fmt(toMin(primarySec.start))}–${fmt(toMin(primarySec.end))}`;
  const secondaryCat = course.reqCats.find((c) => c !== "CS Core");

  return (
    <div className="card">
      <div className="top">
        <span className="code">{course.code}</span>
        <span className="pill cr">{course.units} cr</span>
        {statusPill}
      </div>
      <div className="title">{course.title}</div>
      <div className="prof">{course.instructor}</div>
      <div className="desc">{course.desc}</div>
      <div className="tags">{course.vibes.slice(0, 3).map((v) => <VibePill key={v} name={v} />)}</div>
      <div className="prereq-box">
        <div className="h">Prerequisites</div>
        <div className="v">{course.prereqs.length ? course.prereqs.join(", ") : "None"}</div>
        {pr.kind === "missing" && <div className="miss">Missing: {pr.missing.join(", ")}</div>}
      </div>
      <div className="spacer"></div>
      <div className="meta">
        <span>🕘 {meetText}</span>
        <span className={"seats" + (seatsFull ? " full" : "")}>👥 {course.seats[0]}/{course.seats[1]}</span>
      </div>
      <div className="cat-tags">
        {course.reqCats.includes("CS Core") && <span className="cat core">CS Core</span>}
        {secondaryCat && <span className="cat core">{secondaryCat}</span>}
        {course.ge.slice(0, 1).map((g) => <span key={g} className="cat sci">{g}</span>)}
      </div>
      {btn}
      {note}
    </div>
  );
}
