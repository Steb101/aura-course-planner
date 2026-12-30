import { test } from "node:test";
import assert from "node:assert/strict";
import { toMin, fmt, prereqStatus, findConflict, computeVibe } from "./logic.js";

const section = (days, start, end) => ({ days, start, end });
const course = (code, sections, extra = {}) => ({
  code, sections, units: 4, workload: "medium", grader: "fair", prereqs: [], ...extra,
});

test("toMin and fmt handle noon, midnight and afternoon times", () => {
  assert.equal(toMin("13:05"), 785);
  assert.equal(fmt(0), "12:00 AM");
  assert.equal(fmt(12 * 60), "12:00 PM");
  assert.equal(fmt(785), "1:05 PM");
});

test("prereqStatus reports none, met and the missing codes", () => {
  const done = new Set(["A"]);
  assert.deepEqual(prereqStatus({ prereqs: [] }, done), { kind: "none", missing: [] });
  assert.deepEqual(prereqStatus({ prereqs: ["A"] }, done), { kind: "met", missing: [] });
  assert.deepEqual(prereqStatus({ prereqs: ["A", "B"] }, done), { kind: "missing", missing: ["B"] });
});

test("findConflict detects overlap on a shared day, including lab sections", () => {
  const taken = course("A", [section(["Tue"], "09:00", "10:20"), section(["Fri"], "11:00", "12:50")]);
  const next = course("B", [section(["Mon", "Fri"], "12:00", "13:00")]);
  assert.deepEqual(findConflict(next, [taken]), { with: "A", day: "Fri" });
});

test("findConflict allows touching times, other days and the course itself", () => {
  const taken = course("A", [section(["Mon"], "09:00", "10:00")]);
  assert.equal(findConflict(course("B", [section(["Mon"], "10:00", "11:00")]), [taken]), null);
  assert.equal(findConflict(course("C", [section(["Tue"], "09:00", "10:00")]), [taken]), null);
  assert.equal(findConflict(taken, [taken]), null);
});

test("computeVibe marks an empty schedule", () => {
  assert.deepEqual(computeVibe([]), { score: 100, level: "low", factors: [], empty: true });
});

test("computeVibe penalizes units above 16", () => {
  const list = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) =>
    course(d, [section([d], "10:00", "11:00")])
  );
  assert.equal(computeVibe(list.slice(0, 4)).score, 100);
  assert.equal(computeVibe(list).score, 88);
});

test("computeVibe lowers the level for heavy, hard-grader courses", () => {
  const list = ["Mon", "Tue", "Wed", "Thu"].map((d) =>
    course(d, [section([d], "10:00", "11:00")], { workload: "heavy", grader: "hard" })
  );
  const two = computeVibe(list.slice(0, 2));
  assert.deepEqual([two.score, two.level], [72, "medium"]);
  const four = computeVibe(list);
  assert.deepEqual([four.score, four.level], [44, "high"]);
});

test("computeVibe penalizes classes starting before 9:00", () => {
  assert.equal(computeVibe([course("A", [section(["Mon"], "08:59", "09:50")])]).score, 96);
  assert.equal(computeVibe([course("A", [section(["Mon"], "09:00", "09:50")])]).score, 100);
});

test("computeVibe counts breaks of 10 minutes or less between different courses", () => {
  const first = course("A", [section(["Mon"], "10:00", "10:50")]);
  assert.equal(computeVibe([first, course("B", [section(["Mon"], "11:00", "11:50")])]).score, 96);
  assert.equal(computeVibe([first, course("B", [section(["Mon"], "11:01", "11:50")])]).score, 100);
  const ownLab = course("C", [section(["Mon"], "10:00", "10:50"), section(["Mon"], "11:00", "11:50")]);
  assert.equal(computeVibe([ownLab]).score, 100);
});

test("computeVibe flags three sessions on one day", () => {
  const result = computeVibe([
    course("A", [section(["Mon"], "09:00", "10:00")]),
    course("B", [section(["Mon"], "11:00", "12:00")]),
    course("C", [section(["Mon"], "13:00", "14:00")]),
  ]);
  assert.equal(result.score, 95);
  assert.ok(result.factors.some((f) => f.text === "3 sessions stacked on Monday."));
});
