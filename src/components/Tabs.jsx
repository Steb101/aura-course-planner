// src/components/Tabs.jsx
const TABS = [
  { id: "discovery", label: "Course Discovery", icon: "🔍" },
  { id: "recommended", label: "Recommended for You", icon: "🎓" },
  { id: "schedule", label: "My Schedule", icon: "🗓️" },
];

export default function Tabs({ tab, setTab, scheduledCount, onLeaveDiscovery }) {
  return (
    <div className="tabs" role="tablist" aria-label="Main navigation">
      {TABS.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={tab === t.id}
          className="tab"
          onClick={() => {
            setTab(t.id);
            if (t.id !== "discovery") onLeaveDiscovery();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setTab(t.id);
            }
          }}
        >
          <span aria-hidden="true">{t.icon}</span> {t.label}
          {t.id === "schedule" && scheduledCount > 0 && <span className="count">{scheduledCount}</span>}
        </button>
      ))}
    </div>
  );
}
