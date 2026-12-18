# ApplyTrack — Internship & Job Application Tracker

A full-stack **MERN** web application that helps students and job seekers organize internship and job applications, move applications through hiring stages, track follow-up reminders, and monitor live progress statistics in one clean dashboard.

---

## Problem Statement

While applying to dozens of internships and jobs across portals and emails, candidates quickly lose track of application stages, job posting links, interview notes, and follow-up dates in messy spreadsheets or notes apps. **ApplyTrack** centralizes every application with fast status updates, smart follow-up alerts, server-side search/filtering, and MongoDB-aggregated progress metrics.

---

## Features & Functionality

- **Full CRUD Management:** Add, view, edit, and delete job/internship applications with confirmation before deletion.
- **Hiring Pipeline & Quick Status Updates:** Move applications inline across `Saved` → `Applied` → `Assessment` → `Interview` → `Offer` / `Rejected` via `PATCH /api/applications/:id/status`.
- **Live Dashboard Metrics (MongoDB Aggregation):**
  - *Total Tracked* (Saved vs. Applied breakdown)
  - *Active Pipeline* (Assessments + Interviews)
  - *Offers* (and Rejected count)
  - *Follow-Ups Due* (clickable card to jump directly to due/overdue items)
  - *Progress Rate* (`(Assessment + Interview + Offer) / non-Saved applications`)
- **Clickable Status Pipeline Pills:** Filter instantly by stage with live counts.
- **Server-Side Search, Filter & Sort:** Search by company, role, location, or notes; filter by work mode (`Remote`, `Hybrid`, `Onsite`), priority (`Low`, `Medium`, `High`), and follow-up state (`Due / Overdue`); sort by newest applied, oldest applied, follow-up date, or company (A–Z).
- **Smart Follow-Up Highlighting:** Flags cards with `Overdue` (red border/badge), `Follow-up Today` (amber), or `Upcoming` (blue), while ignoring terminal statuses (`Offer`, `Rejected`).
- **Validation & Error Handling:** Client-side and server-side validation for required fields, enums, dates, `http://`/`https://` job URLs, and malformed MongoDB ObjectIds, plus centralized Express error middleware and clear loading, empty, and error UI states with retry actions.

---

## Technologies Used

- **Frontend:** React 18, Vite 6, responsive modern CSS (zero heavy UI library bloat)
- **Backend:** Node.js (ESM), Express.js 4, CORS, dotenv
- **Database:** MongoDB with Mongoose 8
- **Testing:** Node.js built-in test runner (`node --test`)

---

## Application Architecture

```text
React (Vite) Frontend ──HTTP/JSON──▶ Express REST API ──Mongoose──▶ MongoDB
```

```text
applytrack/
├── client/                              # React + Vite frontend
│   ├── src/
│   │   ├── api/client.js                # Centralized fetch wrapper
│   │   ├── utils/format.js              # Status/priority helpers, date & URL checks
│   │   ├── components/
│   │   │   ├── SummaryCards.jsx         # Live metric cards
│   │   │   ├── StatusPipelineBar.jsx    # Clickable stage pills with counts
│   │   │   ├── FilterBar.jsx            # Search, filters, sort & clear controls
│   │   │   ├── ApplicationCard.jsx      # Card with inline quick status dropdown
│   │   │   ├── ApplicationModal.jsx     # Add/edit form with validation
│   │   │   ├── ConfirmModal.jsx         # Reusable delete confirmation dialog
│   │   │   └── Toast.jsx                # Feedback notifications
│   │   ├── App.jsx                      # Main workspace orchestration
│   │   ├── index.css                    # Design tokens & responsive styles
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/                              # Node.js + Express + MongoDB backend
│   ├── src/
│   │   ├── config/db.js                 # Mongoose connection helper
│   │   ├── models/Application.js        # Schema, enums & indexes
│   │   ├── utils/
│   │   │   ├── followUp.js              # Follow-up classifier & progress rate helper
│   │   │   └── validators.js            # Strict payload, ObjectId, URL & regex helpers
│   │   ├── middleware/
│   │   │   ├── asyncHandler.js
│   │   │   └── errorHandler.js          # 404 & centralized error handler
│   │   ├── controllers/
│   │   │   └── applicationController.js # CRUD, filters, quick status & /stats aggregation
│   │   ├── routes/applicationRoutes.js  # REST route bindings
│   │   ├── scripts/seed.js              # Sample student application dataset
│   │   ├── tests/
│   │   │   └── followUpAndValidators.test.js
│   │   ├── app.js                       # Express app assembly
│   │   └── server.js                    # Entry point
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server & database health check |
| `GET` | `/api/applications` | List with `?search=&status=&workMode=&priority=&followUp=due&sort=` |
| `GET` | `/api/applications/stats` | MongoDB-aggregated status counts, work-mode breakdown, overdue follow-ups & progress rate |
| `GET` | `/api/applications/:id` | Get a single application |
| `POST` | `/api/applications` | Create a new application (with validation) |
| `PUT` | `/api/applications/:id` | Update full application details |
| `PATCH` | `/api/applications/:id/status` | Quick-update application status |
| `DELETE` | `/api/applications/:id` | Delete an application |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v18+ (LTS recommended) and `npm`
- **MongoDB** (local MongoDB Community Server or a free **MongoDB Atlas** cluster)
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/sahiljalak2004-cyber/applytrack.git
cd applytrack
```

### 2. Configure & Install Backend
```bash
cd server
cp .env.example .env
# Edit .env and set MONGODB_URI (local or MongoDB Atlas connection string)
npm install
```

Optional — load 6 realistic sample internship applications:
```bash
npm run seed
```

### 3. Configure & Install Frontend
```bash
cd ../client
cp .env.example .env
npm install
```

---

## Running the Application

Open two terminal windows:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser. Verify backend health anytime at `http://localhost:5000/api/health`.

### Running Tests
```bash
cd server
npm test
```

---

## Known Limitations

- **Single-user workspace (no authentication yet):** Kept open so reviewers can test all workflows immediately without sign-up friction. Multi-user JWT/session auth is the logical next enhancement.
- **No pagination:** Currently loads all matching applications, which is fast for typical student application volumes (10–500 entries).
- **No email/push reminders:** Follow-up alerts are displayed inside the dashboard rather than sent via scheduled email notifications.
- **No resume file attachments or CSV export:** Applications store notes and job links only.
- **Unit tests focus on pure helpers:** Automated API integration tests (Supertest + test DB) and frontend component tests are not yet added.
- **UTC day boundaries for follow-ups:** Server-side `getTodayUtcBounds` evaluates "today" in UTC so dates stay consistent across machines. In timezones east of UTC (e.g., IST `+05:30`), between `00:00–05:29 AM` local time UTC is still the previous day, so a follow-up due locally today can briefly display as `upcoming` until `05:30 AM` IST.

---

## Screenshots / Demonstration

### Dashboard & Pipeline Distribution (Light Mode)
![ApplyTrack Dashboard (Light Mode)](docs/screenshots/01-dashboard-light.png)

### Follow-Ups Due Filter (Overdue & Due Today Highlights)
![Follow-Ups Due Filter](docs/screenshots/02-follow-ups-due.png)

### Live Partial Search & Filtered View
![Live Search Filtered](docs/screenshots/03-search-filtered.png)

### Dark Mode & Table Layout
![Dark Mode Table View](docs/screenshots/04-dark-table-view.png)

### Add Application Modal
![Add Application Modal](docs/screenshots/05-add-application-modal.png)

---

## AI Development Experience (Code0 VS Code Extension)

**Code0 (`frigga.code0`)** was connected to the local `applytrack` workspace inside VS Code (OpenRouter free model, `asks first` review mode so no edits were applied automatically). Every suggestion was independently checked against the actual source files before accepting, refining, or declining it.

### Activity 1: Schema Validation & MongoDB Index Review (`server/src/models/Application.js`)
- **How Code0 helped:** Inspected `Application.js` alongside controller query patterns (`listApplications`, `getApplicationStats`), flagged the missing model-level `http:`/`https:` URL validator, and recommended indexes for search, compound filters, overdue follow-ups, and sorting.
- **What I independently verified:** Checked the trade-offs of each suggestion against ApplyTrack's query UX and timezone assumptions:
  - A MongoDB `$text` index only matches **whole stemmed words**, so partial live search (`"fri"` → `"Frigga"`, `"dev"` → `"Developer"`) would stop working.
  - A strict `appliedDate <= new Date()` schema validator risks false rejections for users east of UTC (e.g., IST `+05:30`) or clock skew.
  - Adding five overlapping indexes adds unnecessary write overhead; keeping only high-value indexes matching actual query prefixes is cleaner.
- **Final outcome:** Accepted the model-level `jobUrl` (`http:`/`https:`) validator and two targeted indexes (`{ followUpDate: 1, status: 1 }` and `{ appliedDate: -1, createdAt: -1 }`). Deliberately kept escaped `$regex` `$or` search for substring UX and skipped redundant indexes and the strict future-date validator.

### Activity 2: Stats Aggregation & Edge-Case Walkthrough (`getApplicationStats` / `server/src/utils/followUp.js`)
- **How Code0 helped:** Traced `calculateProgressRate`, `overdueCount`, `dueTodayCount`, empty-DB behavior, UTC bounds, and terminal status (`Offer`/`Rejected`) exclusions across `applicationController.js` and `followUp.js`.
- **What I independently verified:** Line-by-line review of `followUp.js` confirmed the formula and zero-guard were accurate, spotted an unused `const saved = statusCounts.Saved || 0;` variable, and noted the IST (`+05:30`) `00:00–05:29 AM` UTC rollover edge case that Code0 glossed over.
- **Final outcome:** Removed the unused `saved` variable in `followUp.js` and documented the UTC day-boundary behavior under **Known Limitations**.

### Activity 3: Input Validation, URL Safety & Error Handling Audit (`validators.js` / `errorHandler.js`)
- **How Code0 helped:** Identified missing upper-bound length checks in `validateApplicationPayload` (allowing oversized payloads to hit Mongoose or `new URL()`), untrimmed enum strings, uncapped `req.query.search` length in `listApplications`, and unbounded `ValidationError` message joining. Also confirmed `escapeRegex` uses a static character class with no ReDoS risk.
- **What I independently verified:** Caught two inaccuracies in Code0's own output: (1) its first pass claimed 500 errors did not return `err.message`, whereas `errorHandler.js` line 40 actually sent `err.message` even for `statusCode >= 500`; and (2) its second pass claimed `status: ""` threw a `400`, whereas line 56 defaulted falsy `status` values to `"Applied"`. Also declined an SSRF private-IP blocklist because job URLs are only stored and never fetched server-side.
- **Final outcome:** Added max-length guards matching schema limits across all string fields (including checking `jobUrl.length <= 300` before `new URL()`), trimmed `status`/`workMode`/`priority`, capped search terms at 100 characters in `applicationController.js`, truncated joined `ValidationError` messages to 500 characters, and masked internal messages behind `"Internal server error."` on `500+` responses.

### Activity 4: Unit Test Edge Cases (`server/src/tests/followUpAndValidators.test.js`)
- **How Code0 helped:** Proposed additional edge-case unit tests covering UTC midnight day boundaries in `classifyFollowUp`, empty/terminal-only denominators in `calculateProgressRate`, and full metacharacter coverage in `escapeRegex`.
- **What I independently verified:** Caught two mistakes in Code0's suggested test code: (1) it used Jest syntax (`expect().toBe()`) instead of this repo's built-in `node:test` + `node:assert/strict`; and (2) it claimed `escapeRegex` is **idempotent** (`escapeRegex(escapeRegex(x)) === escapeRegex(x)`), which is mathematically false because escaping a backslash doubles it (`\` → `\\`).
- **Final outcome:** Rewrote the tests properly using `node:test` / `assert.equal`, added exact UTC boundary tests, terminal-only / empty `calculateProgressRate` tests, full metacharacter + empty-string `escapeRegex` tests, and max-length/enum-trimming tests in `validateApplicationPayload`. All `8/8` unit tests pass (`npm test`).
