# Salary Management — Requirements (v1)

> Written before any code. Assumptions are marked **[A]** and were sent to the client as
> clarification questions; they will be revisited if answers differ.

## 1. Goal

ACME's HR team manages salary data for ~10,000 employees across several countries in Excel.
Give the **HR Manager** a web application to:

1. **Maintain** salary records reliably (one source of truth instead of spreadsheets).
2. **Answer "how do we pay people?"** in seconds, without building pivot tables.

Success = the HR Manager can find, add, update or remove an employee in under a minute,
and can answer the questions in §3.2 from one screen.

## 2. Persona & key questions

**HR Manager** — comfortable with Excel, not technical. Typical questions:

- What is the min / max / average / median salary in **a country**?
- What does a **job title** pay in a given country (is this offer in range)?
- Where is our headcount and payroll concentrated (country, department)?
- Who are the people in a given country / department / role?

## 3. Scope (in)

### 3.1 Employee management
- Paginated, server-side **list** of employees (10k rows must stay fast).
- **Search** by name or email; **filter** by country, department, job title; **sort** by name, salary, hire date.
- **Create / edit / delete** an employee with validation and clear error messages.
- Employee fields: full name, email (unique), job title, department, country, annual salary,
  currency (derived from country), hire date.

### 3.2 Salary insights
- **Org overview:** headcount, number of countries, total annual payroll and median salary (in USD).
- **By country:** headcount, min / max / average / median salary in **local currency**.
- **By job title within a country:** min / max / average / median, headcount.
- **By department:** headcount and average salary (USD) — for org-level comparison.

### 3.3 Data & delivery
- Seed script generating **10,000 realistic employees**, deterministic (fixed random seed).
- Deployed application + short demo video.
- Fast, deterministic unit and request tests for the core logic.

## 4. Key decisions

| Topic | Decision | Reasoning |
|---|---|---|
| Currency **[A]** | Store salary in the employee's **local currency**; convert to USD with a **fixed, versioned rate table** only for cross-country figures. | HR pays and benchmarks people locally; averaging INR with USD is meaningless. Fixed rates keep numbers reproducible and testable. |
| Salary meaning **[A]** | **Annual base salary** only. | Most common basis for comparison; bonus/allowances vary by country. |
| Aggregations | Computed in **SQL** (`GROUP BY`, `percentile_cont` for median). | Correct and fast at 10k rows; no data shipped to the browser. |
| Stack | Rails 8 API + PostgreSQL; React + TypeScript (Vite) + Mantine UI. | Matches the role; mature, productive, well-tested ecosystem. |
| Engineering | Test-driven (red → green → refactor), small incremental commits. | Behaviour is specified before it is built and history shows reasoning. |

## 5. Deliberately out of scope (and why)

| Left out | Why |
|---|---|
| Authentication / roles **[A]** | Single persona; adds no signal for the core problem in a 24h window. Would add Rails 8 auth + an `hr_manager` role next. |
| Salary history / raises **[A]** | Current salary answers the stated questions. Schema keeps salary on the employee; history would move to a `salary_revisions` table. |
| Excel / CSV import **[A]** | Valuable for migration, but seeding proves scale. First item for v2. |
| Live FX rates | External dependency, non-deterministic numbers; fixed rates are enough for comparison. |
| Bonuses, equity, benefits | Different rules per country; would dilute the core. |
| Audit log, approvals, multi-tenant | Needed for production HR, not to validate the product. |

## 6. Non-functional requirements

- List and insight endpoints respond in **< 300 ms** with 10k employees (indexed columns, SQL aggregates, pagination).
- Inputs validated on the server (UI validation is convenience only).
- Test suite runs in seconds and is deterministic (no network, no random data without a seed).

## 7. Open questions sent to the client

1. Local currency vs single currency for comparison?
2. Base salary only, or include bonus/allowances?
3. Is salary history needed?
4. Specific insight questions the HR Manager needs most?
5. Is authentication expected?
6. Is Excel/CSV import expected?
