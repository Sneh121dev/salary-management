# How to Run and Test

A step-by-step guide to running the Salary Management app locally, checking each feature by hand,
and running the automated tests.

---

## 1. Prerequisites

| Tool | Version | Check with |
|---|---|---|
| Ruby | 3.4.1 | `ruby -v` |
| Node.js | 24.x | `node -v` |
| PostgreSQL | 15+ | `psql --version` |

PostgreSQL needs a role that can create databases. If your user has none yet:

```bash
sudo -u postgres createuser -s "$USER"          # default port 5432
sudo -u postgres createuser -s -p 5433 "$USER"  # if PostgreSQL runs on 5433
```

If PostgreSQL is **not on port 5432**, tell the tools where it is (add this to `~/.bashrc` to make it stick):

```bash
export PGPORT=5433
```

---

## 2. First-time setup

Run once, from the project root:

```bash
# Backend
cd backend
bundle install
bin/rails db:prepare      # creates the development and test databases
bin/rails db:seed         # loads 10,000 employees (takes ~2 seconds)
cd ..

# Frontend
cd frontend
npm install
cd ..
```

The seed is **deterministic**: it always produces the same 10,000 employees, so the
figures in section 4 will match what you see.

---

## 3. Starting and stopping the app

### Option A: one command

```bash
bin/dev                       # API on :3000, app on :5173
FRONTEND_PORT=5180 bin/dev    # use this if port 5173 is already taken
```

Press **Ctrl-C** to stop both servers.

### Option B: two terminals

```bash
# Terminal 1 – API
cd backend && bin/rails server

# Terminal 2 – frontend
cd frontend && npm run dev            # or: npx vite --port 5180
```

### Where to go

| What | URL |
|---|---|
| The app | http://127.0.0.1:5173 (or the port you chose) |
| API health check | http://127.0.0.1:3000/up (green page = OK) |
| API example | http://127.0.0.1:3000/api/v1/insights/overview |

The frontend dev server forwards every `/api` request to Rails, so you only open the app URL.

### Resetting the data

Any time you want to undo your manual changes:

```bash
cd backend && bin/rails db:seed       # wipes employees and reloads the same 10,000
```

---

## 4. Manual test checklist

Work through these in order. Each step says what to do and what you should see.
Figures assume the standard seed (run `bin/rails db:seed` first if you've edited data).

### 4.1 Navigation

| # | Do | Expect |
|---|---|---|
| 1 | Open the app URL | You land on **Employees** (the root redirects there) |
| 2 | Click **Insights** in the left menu | The Salary insights page opens; the menu item is highlighted |
| 3 | Reload the browser on `/insights` | The page reloads on Insights (deep links work) |

### 4.2 Employee list

| # | Do | Expect |
|---|---|---|
| 1 | Open **Employees** | Header shows **10,000 employees**; 25 rows per page; pagination at the bottom shows **Showing 1–25 of 10,000** |
| 2 | Look at the Salary column | Each salary is in that person's **local currency** (₹ for India, € for Germany, ¥ for Japan, …) |
| 3 | Click page **2**, then the **last page** | Rows change; the last page shows **9,976–10,000** |

### 4.3 Search

| # | Do | Expect |
|---|---|---|
| 1 | Type `sharma` in **Search name or email** | After a short pause the list filters to **33 employees** |
| 2 | Type part of an email, e.g. `.1234@` | Only the matching employee is listed |
| 3 | Type `%` | **No employees match these filters.** (wildcards are treated as plain text) |
| 4 | Clear the box | The full list (10,000) returns |

### 4.4 Filters

| # | Do | Expect |
|---|---|---|
| 1 | Choose **Country → India** | Only Indian employees, all in ₹ |
| 2 | Also choose **Department → Engineering** | **592 employees** |
| 3 | Also choose a **Job title** | List narrows further |
| 4 | Look at the browser address bar | Filters are in the URL (e.g. `?country=IN&department=Engineering`); copy it into a new tab and the same view opens |
| 5 | Clear each filter with its **×** | Back to 10,000 |

### 4.5 Sorting

| # | Do | Expect |
|---|---|---|
| 1 | Default | Sorted by **Name A→Z** (arrow on the Name header) |
| 2 | Click **Name** | Z→A |
| 3 | Click **Salary** | Lowest first. Click again: highest first, with **$240,000** salaries at the top |
| 4 | Click **Hire date** twice | Most recently hired first |

> Salary sorting compares the **USD equivalent**, so a ¥22,040,000 salary (≈ $148k) correctly
> ranks below a $240,000 one. Within a single country this is the same as sorting the local amount.

### 4.6 Add an employee

| # | Do | Expect |
|---|---|---|
| 1 | Click **Add employee**, then **Save** with the form empty | Red messages under each field: *Full name is required*, *Country is required*, etc. Nothing is saved |
| 2 | Enter an email without `@` and Save | *Enter a valid email* |
| 3 | Enter salary `0` | *Annual salary must be greater than 0* |
| 4 | Pick a hire date in the future | *Hire date can't be in the future* |
| 5 | Choose **Country → Germany** | Salary label changes to **Annual salary (EUR)** |
| 6 | Fill in valid values, e.g. *Test Person*, `test.person@acme.example`, *QA Engineer*, *Engineering*, Germany, `70000`, `2025-01-15`, and Save | Green **Employee added** toast; dialog closes; header shows **10,001 employees** |
| 7 | Search `test.person` | The new employee appears with **€70,000** |
| 8 | Add another employee with the **same email** (any letter case) | Server error under Email: *Email has already been taken* |

Job title and department suggest existing values as you type, but you can also enter a new one.

### 4.7 Edit an employee

| # | Do | Expect |
|---|---|---|
| 1 | Click the **pencil** on *Test Person* | Dialog opens with their current values filled in |
| 2 | Change salary to `75000`, Save | **Employee updated** toast; row shows **€75,000** |
| 3 | Edit again, change **Country → United Kingdom**, Save | Currency changes to **£** (currency always follows the country) |
| 4 | Edit and set email to another employee's email | *Email has already been taken*; nothing saved |

### 4.8 Delete an employee

| # | Do | Expect |
|---|---|---|
| 1 | Click the **trash** icon on *Test Person* | Confirmation dialog naming the employee |
| 2 | Click **Cancel** | Nothing deleted |
| 3 | Click trash again → **Delete** | Toast *Test Person was removed*; header back to **10,000 employees** |

### 4.9 Salary insights

| # | Do | Expect |
|---|---|---|
| 1 | Open **Insights** | Four tiles: **Headcount 10,000** (8 departments), **Countries 12**, **Total annual payroll $806.4M**, **Median salary $69,005** (average $80,643) |
| 2 | Read the subtitle | Mentions fixed exchange rates **(2026-01-01)** |
| 3 | **Pay by country** chart | One bar per country, average salary in USD; hover a bar to see the exact value |
| 4 | **Pay by country** table | United States: **3,070** people, min **$42,500**, median **$106,500**, max **$240,000**. India: **1,950**, median **₹2,510,000** (local currency) |
| 5 | **Pay by job title** section | Defaults to the largest country (United States) |
| 6 | Click **Job titles** on the India row (or pick India in the dropdown) | Table switches to India in ₹. *Software Engineer*: **93** people, median **₹2,700,000**, range **₹2,220,000 – ₹3,240,000** |
| 7 | **Departments** | Two bar charts (headcount, average USD salary) and a table. Engineering: **3,002** people, average **$107,368** |

### 4.10 Insights stay in sync with edits

| # | Do | Expect |
|---|---|---|
| 1 | Note the Headcount tile, then add an employee on the Employees page | Back on Insights, headcount is **10,001** and the figures have refreshed |
| 2 | Delete that employee | Headcount returns to **10,000** |

---

## 5. Automated tests

### Run everything

```bash
cd backend  && bundle exec rspec          # 66 examples, ~1s
cd frontend && npm test                   # 22 tests, ~3s
```

### Code quality checks

```bash
cd backend  && bundle exec rubocop        # Ruby style
cd frontend && npm run typecheck          # TypeScript
cd frontend && npm run lint               # oxlint
```

### What the tests cover

| Suite | File | Covers |
|---|---|---|
| Backend | `spec/models/country_spec.rb` | Country catalogue, currency, USD conversion |
| Backend | `spec/models/employee_spec.rb` | Validations, email uniqueness (case-insensitive), normalisation, derived currency |
| Backend | `spec/queries/employee_search_spec.rb` | Search, filters, sorting (incl. USD salary sort), pagination limits, SQL-wildcard safety |
| Backend | `spec/services/salary_insights_spec.rb` | Every insight figure checked against **hand-calculated** values; empty-data case |
| Backend | `spec/services/employee_seeder_spec.rb` | Seed is valid, deterministic, spread across countries, re-runnable |
| Backend | `spec/requests/api/v1/*_spec.rb` | HTTP status codes, JSON shape, 404/422/400 errors for every endpoint |
| Backend | `spec/requests/frontend_spec.rb` | Production serving of the React app for deep links |
| Frontend | `src/lib/format.test.ts` | Money/date formatting per currency |
| Frontend | `src/api/client.test.ts` | Query params, JSON body, 204, 422 field errors |
| Frontend | `src/pages/EmployeesPage.test.tsx` | List, search, sort toggle, client validation, server errors on edit, delete confirmation |
| Frontend | `src/pages/InsightsPage.test.tsx` | KPI tiles, country table, job-title drill-down, departments |

### Running a single test

```bash
cd backend  && bundle exec rspec spec/services/salary_insights_spec.rb
cd backend  && bundle exec rspec spec/queries/employee_search_spec.rb:20   # one example by line
cd frontend && npx vitest run src/pages/EmployeesPage.test.tsx
cd frontend && npm run test:watch                                           # re-run on save
```

---

## 6. Testing the API directly (optional)

With the backend running:

```bash
API=http://127.0.0.1:3000/api/v1

# List / search / filter / sort / page
curl "$API/employees?q=sharma&country=IN&sort=annual_salary&direction=desc&page=1&per_page=5"

# Create
curl -X POST $API/employees -H 'Content-Type: application/json' -d '{
  "employee": {"full_name":"Api Test","email":"api.test@acme.example","job_title":"QA Engineer",
               "department":"Engineering","country_code":"DE","annual_salary":70000,"hire_date":"2025-01-15"}}'

# Update (replace 123 with the id returned above)
curl -X PATCH $API/employees/123 -H 'Content-Type: application/json' -d '{"employee":{"annual_salary":75000}}'

# Validation errors -> 422 with {"errors": {...}}
curl -X POST $API/employees -H 'Content-Type: application/json' -d '{"employee":{"email":"bad"}}'

# Delete -> 204
curl -X DELETE $API/employees/123

# Insights
curl $API/insights/overview
curl $API/insights/countries
curl $API/insights/countries/IN/job_titles
curl $API/insights/departments
curl $API/lookups
```

---

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| `connection to server on socket ".../.s.PGSQL.5432" failed` | PostgreSQL is on another port: `export PGPORT=5433` (or your port) and retry |
| `role "<you>" does not exist` | Create it: `sudo -u postgres createuser -s -p <port> "$USER"` |
| `Port 5173 is in use` / `--strictPort` error | Another app uses it: `FRONTEND_PORT=5180 bin/dev` |
| `A server is already running (pid: …)` | An old Rails process is still up: `kill $(cat backend/tmp/pids/server.pid)` |
| The app shows *Could not load employees* | The API isn't running; check http://127.0.0.1:3000/up |
| Numbers differ from section 4 | Data was edited; run `cd backend && bin/rails db:seed` to reset |
| `ActiveRecord::PendingMigrationError` | `cd backend && bin/rails db:migrate` |
