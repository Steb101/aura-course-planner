# Aura Course Planner

Course discovery and scheduling app: search, prerequisite checks, conflict detection, weekly calendar and a workload "Vibe Check".

**Write-up and live demo:** https://steb.inc/projects/aura-course-planner

## About

Planning a quarter usually means juggling the registration portal, a degree audit, the catalog and a spreadsheet. Aura puts it in one place: search the catalog, see at a glance whether you meet the prerequisites, add courses to a weekly calendar that flags time conflicts, and get a workload score before you commit.

It was designed and tested as a team through several rounds of user evaluation; the coded prototype is a React single-page app with no backend. Try it below.

## Highlights

- Live search by code, title, professor or department, with filters
- Automatic prerequisite checks and time-conflict warnings
- Recommendations based on degree progress
- Weekly calendar and a "Vibe Check" workload score

## Tech

React 18 · Vite · Usability testing

## Run it

```bash
npm install
npm run dev        # then open the printed URL
npm run build      # production build in dist/
npm test           # unit tests for the scheduling logic (Node 18+)
```

## Credits

Team: Nathan Martin (lead developer), Youssef Dessouky, Jieyang Yu, Yahir Ledezma.

Youssef ran the usability evaluation as timer and error logger: recording task times and counting errors across participant sessions, which fed the redesign.

---

Built at UC Irvine (2026).
