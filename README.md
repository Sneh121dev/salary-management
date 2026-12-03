# ACME Salary Management

A web application for an HR Manager to maintain salary records for ~10,000 employees
across 12 countries and answer "how do we pay people?" from one screen.

- **Employees**: server-side paginated list with search (name/email), filters (country,
  department, job title), sorting (name, salary, hire date), and create/edit/delete with validation.
- **Insights**: org headcount, payroll and median (USD); per-country and per-job-title
  min/median/average/max in **local currency**; department headcount and average pay (USD).

Requirements, assumptions and scope decisions: [`docs/requirements.md`](docs/requirements.md).
Step-by-step run and test guide (manual checklist + automated tests): [`docs/how-to-run-and-test.md`](docs/how-to-run-and-test.md).

## Stack

| Layer | Choice |
|---|---|
| API | Rails 8.1 (API mode), PostgreSQL, RSpec + FactoryBot + Shoulda |
| UI | React 19 + TypeScript, Vite, Mantine 9 (+ charts), TanStack Query, React Router, Vitest + Testing Library |
| Deploy | One Docker image (Rails serves the built React app), Render blueprint |

## Running locally

Prerequisites: Ruby 3.4.1, Node 24, PostgreSQL 15+.

```bash
# Backend (http://localhost:3000)
cd backend
bundle install
bin/rails db:prepare     # creates the databases
bin/rails db:seed        # 10,000 deterministic employees (~2s); SEED_COUNT=500 for fewer
bin/rails server

# Frontend (http://localhost:5173, proxies /api to Rails)
cd frontend
npm install
npm run dev
```

Or start both at once from the project root: `bin/dev` (use `FRONTEND_PORT=5180 bin/dev` if 5173 is taken).

If PostgreSQL is not on the default port, set `PGPORT` (for example `export PGPORT=5433`).

## Tests and checks

```bash
cd backend  && bundle exec rspec && bundle exec rubocop
cd frontend && npm test && npm run typecheck && npm run lint
```

Both suites are deterministic and need no network: 66 backend examples (~1s), 22 frontend tests (~3s).
Insight specs assert against figures worked out by hand from a small fixture.

## API

All under `/api/v1`, JSON.

| Method & path | Purpose |
|---|---|
| `GET /employees?q=&country=&department=&job_title=&sort=&direction=&page=&per_page=` | Paginated list (`data`, `meta`) |
| `GET/POST/PATCH/DELETE /employees[/:id]` | CRUD; `422` returns `{ errors: { field: [..] } }` |
| `GET /lookups` | Countries (currency, USD rate), departments, job titles |
| `GET /insights/overview` | Headcount, countries, payroll, average and median (USD) |
| `GET /insights/countries` | Per-country stats in local currency (+ USD average) |
| `GET /insights/countries/:code/job_titles` | Per-job-title stats within a country |
| `GET /insights/departments` | Headcount and average salary per department (USD) |

## Design notes

- **Currency.** Salaries are stored in the employee's local currency; the currency is derived
  from the country and cannot be set by the client. Cross-country figures use a fixed, versioned
  rate table (`backend/config/countries.yml`) so numbers are reproducible.
- **Aggregations in SQL.** `GROUP BY` with `percentile_cont(0.5)` for medians; USD conversion is
  a `CASE` expression over the rate table. No rows are shipped to the browser for insights.
- **Performance.** B-tree indexes on filter and sort columns, trigram (GIN) indexes for `ILIKE`
  search on name/email. With 10k rows every endpoint answers in under 30 ms locally.
- **Data integrity.** Validations in the model plus database constraints (`NOT NULL`, unique email,
  `annual_salary > 0`). Emails are normalised to lowercase.
- **UI state.** List filters live in the URL, so a filtered view can be bookmarked or shared.
  Saving or deleting refreshes the list, filter values and insights.

## Deployment

The root `Dockerfile` builds the frontend, copies it into Rails, and produces a single image.
On boot the entrypoint runs migrations and seeds the demo data **only if the table is empty**.

Render: *New → Blueprint* → select this repository. `render.yaml` provisions the web service
and a PostgreSQL database and generates `SECRET_KEY_BASE`.

Any Docker host works too: `docker build -t salary-management .` and run it with
`DATABASE_URL` and `SECRET_KEY_BASE` set.
