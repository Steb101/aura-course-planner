// src/components/VibePill.jsx
export default function VibePill({ name }) {
  const lower = name.toLowerCase();
  let cls = "v-neutral";
  if (["engaging", "fast-paced", "inspiring"].includes(lower)) cls = "v-engaging";
  else if (["helpful", "chill"].includes(lower)) cls = "v-helpful";
  else if (lower.includes("project") || lower.includes("group")) cls = "v-project";
  else if (lower.includes("heavy") || lower.includes("hard")) cls = "v-heavy";
  return <span className={"vibe " + cls}>{name}</span>;
}
