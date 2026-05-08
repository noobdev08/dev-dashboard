# DevPerformance — Developer Productivity MVP

A full-stack MVP that helps developers move from raw engineering metrics to clear interpretation and actionable next steps.

Built as part of the theproducts.in intern assignment.

---

## The Problem

Developers can already see metrics like cycle time, lead time, and bug rate. The problem is that **metrics alone don't explain what's happening or what to do next.** This tool adds an interpretation layer and concrete next steps on top of the raw numbers.

---

## What It Does

- Displays 5 key developer productivity metrics per developer per month
- Interprets the likely story behind those metrics in plain English
- Suggests 1–2 specific, actionable next steps based on the data
- Supports all 8 developers and 2 months (March & April 2026) from the sample dataset

---

## The 5 Metrics

| Metric | Definition |
|---|---|
| **Cycle Time** | Average time from issue moved to In Progress → marked Done |
| **Lead Time** | Average time from PR opened → successful production deployment |
| **PR Throughput** | Count of merged pull requests in the month |
| **Deployment Frequency** | Count of successful production deployments in the month |
| **Bug Rate** | Escaped production bugs / issues completed in the month |

---

## Tech Stack

- **Frontend:** React.js + Tailwind CSS
- **Backend:** Node.js + Express
- **Data:** Sample workbook converted to `db.json` via the `xlsx` npm package
- **No database** — data is loaded from JSON at runtime, keeping the setup simple

---

## Project Structure

```
/
├── frontend/
│   └── src/
│       └── App.jsx          # Main React UI
├── backend/
│   ├── server.js            # Express API server
│   ├── metricEngine.js      # Metric calculation logic
│   ├── db.json              # Converted sample data
│   └── parseXlsx.js         # One-time script to convert workbook to JSON
```

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/dev-dashboard.git
cd devperformance-mvp
```

### 2. Start the backend

```bash
cd backend
npm install
node server.js
# Runs on http://localhost:3001
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## API

### `GET /api/metrics/:devId?month=YYYY-MM`

Returns calculated metrics and interpretation for a developer in a given month.

**Example:**
```
GET /api/metrics/DEV-002?month=2026-04
```

**Response:**
```json
{
  "devName": "Noah Patel",
  "team": "Payments API",
  "level": "SDE1",
  "manager": "Rina Kapoor",
  "patternHint": "Quality watch",
  "metrics": {
    "cycleTime": "5.4 days",
    "leadTime": "3.8 days",
    "throughput": "2 PRs",
    "bugRate": "50%",
    "deploys": 2
  },
  "summary": "An escaped bug is a signal worth investigating..."
}
```

---

## AI Usage

AI (Claude) was used to:
- Understand the workbook data model and metric definitions
- Suggest the React + Express architecture
- Debug a status case mismatch (`'merged'` vs `'Merged'`) that was causing throughput to return zero
- Add monthly filtering across all fact tables
- Fix a `useEffect` linter warning in React

All code was reviewed, understood, and adapted. Product decisions: user journey, interpretation logic, next steps content, and MVP scope were made independently.

---

## Developer Data

8 developers across 3 teams from the sample dataset:

| Developer | Team | Level |
|---|---|---|
| Ava Chen | Payments API | SDE2 |
| Noah Patel | Payments API | SDE1 |
| Ishan Mehta | Payments API | SDE3 |
| Mia Lopez | Checkout Web | SDE1 |
| Lucas Reed | Checkout Web | SDE2 |
| Zara Khan | Checkout Web | SDE1 |
| Emma Roy | Mobile Growth | SDE1 |
| Owen Brooks | Mobile Growth | SDE2 |
