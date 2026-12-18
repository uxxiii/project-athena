# Staff Dashboard + Admin Auth Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a passcode-protected `/staff` dashboard for assigning and logging work, and make `/admin` authenticate on the server.

**Architecture:** Pure auth and permission modules are unit-tested with `node --test` (Node 24 strips TS types, so these modules use only relative imports and erasable syntax). Supabase tables are reached through a typed server-only repo. Next.js route handlers enforce sessions (HMAC-signed httpOnly cookies) and permissions. The client pages are plain React that calls those routes.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind 4, Supabase JS, Node `crypto`, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-18-staff-dashboard-design.md`

## Global Constraints
- Secrets only from env: `ADMIN_PASSWORD`, `SESSION_SECRET`. If either is unset, the matching login fails closed (HTTP 503, "not configured").
- Cookies: `athena_admin` and `athena_staff`, with httpOnly, `secure` in production, sameSite `lax`, path `/`. Staff sessions last 14 days and admin sessions 12 hours.
- Roles are `secretariat` | `head` | `member`. Task status is `todo` | `in_progress` | `done`. Priority is `low` | `medium` | `high` | `urgent`.
- Event slugs come from `src/data/events.ts` (`athena-masterclass`, `athena-wsdc`, `athena-summit`, `mun-picnic`).
- The string `ashweasly` must not appear anywhere in `src/` when the work is done.
- UI matches the existing palette (`gold`, `cream`, `#0b0714`/`#140b24` panels, 2px borders, `shadow-[4px_4px_0px_0px_#000]`).

## Review Focus
- An inactive (deactivated) member with an unexpired cookie must be refused (401) on every staff route. Test: `resolveSession` returns null for an inactive member (Task 4).
- A head editing a task in a different department, or reassigning a task to someone outside their department, must get 403. Test in Task 3.
- A member PATCHing fields other than `status` on their own task must have the extra fields ignored or rejected (403). Test in Task 3.
- A tampered or expired cookie must be rejected, not crash the request. Test in Task 1.
- CSV export with commas, quotes or newlines in task titles or summaries must stay one row per record. Test in Task 5.

---

### Task 1: Crypto primitives (passcode hashing, signed tokens)

**Files:**
- Create: `src/lib/auth/crypto.ts`
- Test: `tests/auth-crypto.test.mjs`
- Modify: `package.json` (add `"test": "node --test tests/*.test.mjs"`)

**Interfaces — Produces:**
- `hashPasscode(passcode: string): string`: `scrypt$<saltHex>$<hashHex>`, 16-byte salt, 64-byte key.
- `verifyPasscode(passcode: string, stored: string): boolean`: constant-time compare; returns false on malformed input.
- `signToken(payload: Record<string, unknown>, secret: string, ttlSeconds: number, now?: number): string`: `base64url(JSON with exp)` + `.` + `base64url(HMAC-SHA256)`.
- `verifyToken<T>(token: string | undefined, secret: string, now?: number): T | null`: null if missing, tampered or expired.
- `generatePasscode(): string`: 8 chars from an unambiguous alphabet (no 0/O/1/I/L).

- [ ] Step 1: Write tests:
  - hash → verify true and wrong passcode false, and `verifyPasscode("x","garbage")===false`.
  - sign → verify round-trips the payload.
  - a token with one character flipped gives null.
  - expiry works (sign with `now=0, ttl=10`, verify with `now=11000`; times in ms, ttl in s) gives null.
  - `verifyToken(undefined, s)===null`.
  - `generatePasscode()` matches `/^[A-HJ-KM-NP-Z2-9]{8}$/`.
- [ ] Step 2: `npm test`: FAIL (module missing).
- [ ] Step 3: Implement with `node:crypto` (`scryptSync`, `randomBytes`, `createHmac`, `timingSafeEqual`).
- [ ] Step 4: `npm test`: PASS.
- [ ] Step 5: Commit `feat(auth): passcode hashing and signed session tokens`.

### Task 2: Server-side admin auth

**Files:**
- Create: `src/lib/auth/admin.ts`, `src/app/api/admin/session/route.ts` (POST login, GET status, DELETE logout).
- Modify:
  - `src/app/api/admin/registrations/route.ts`, `src/app/api/admin/registrations/[id]/route.ts`, `src/app/api/admin/donations/route.ts`
  - `src/app/api/scorecard/route.ts`, `src/app/api/review/route.ts`, `src/app/api/cash-prize/route.ts`
  - `src/lib/scorecard-storage.ts` (delete `ADMIN_MASTER_PASSWORD`)
  - `src/app/admin/page.tsx`, `src/app/admin/payments/page.tsx`, `src/components/admin/AdminScorecardHub.tsx`, `AdminReviewHub.tsx`, `AdminCashPrizeHub.tsx`

**Interfaces — Consumes:** Task 1 `signToken`, `verifyToken`. **Produces:**
- `isAdminRequest(request: Request): boolean`: reads the `athena_admin` cookie from the `cookie` header and verifies it with `SESSION_SECRET`.
- `ADMIN_COOKIE = "athena_admin"`.
- `checkAdminPassword(input: string): boolean`: timing-safe comparison against `process.env.ADMIN_PASSWORD`. False if the env var is unset.

Steps:
- [ ] Step 1: Implement `admin.ts`. Session route:
  - POST `{password}` → 200 and sets the cookie (12h), or 401. Returns 503 if env is unset.
  - GET → `{authenticated: boolean}`.
  - DELETE → clears the cookie.
- [ ] Step 2: Each `/api/admin/*` handler starts with `if (!isAdminRequest(request)) return 401`.
- [ ] Step 3: In scorecard, review and cash-prize, replace every `adminPassword === ADMIN_MASTER_PASSWORD` check with `isAdminRequest(request)`. In scorecard, `isAuthorizedChair` gets a boolean `isAdmin` in place of `adminPassword`. Chair passcode flows are unchanged.
- [ ] Step 4: Clients:
  - Remove the hard-coded constants and the `adminPassword` props, query params and body fields. Same-origin fetch sends the cookie.
  - On mount, `admin/page.tsx` calls GET session to restore auth. Login POSTs and logout DELETEs.
  - `admin/payments/page.tsx` redirects to `/admin` on 401.
- [ ] Step 5: Verify:
  - `grep -r ashweasly src` returns nothing.
  - `npx tsc --noEmit` is clean.
  - With the dev server running, `curl -s -o /dev/null -w "%{http_code}" localhost:3000/api/admin/registrations` gives `401`. Logging in with the password from `.env.local`, then repeating with the cookie jar, gives `200`.
- [ ] Step 6: Commit `fix(admin): server-side admin auth via signed cookie; remove hard-coded password`.

### Task 3: Staff types and permission rules

**Files:** Create `src/lib/staff/types.ts`, `src/lib/staff/permissions.ts`. Test `tests/staff-permissions.test.mjs`.

**Interfaces — Produces** (`types.ts`):
- `StaffRole`, `TaskStatus`, `TaskPriority` unions.
- `StaffMember {id, username, name, role, department, title, active, createdAt}`, without the hash.
- `StaffTask {id, title, description, eventSlug|null, department, assigneeId, createdById, priority, status, dueDate|null, createdAt, updatedAt, completedAt|null}`.
- `TaskComment {id, taskId, authorId, body, createdAt}`.
- `WorkLog {id, staffId, taskId|null, eventSlug|null, summary, hours, link|null, workDate, createdAt}`.
- `Actor = Pick<StaffMember,"id"|"role"|"department">`.

(`permissions.ts`, pure, type-only imports):
- `canViewTask(actor, task): boolean`.
- `canCreateTaskFor(actor, assignee: Actor): boolean`. A head may create only when `assignee.department === actor.department`.
- `canEditTask(actor, task, patch: Record<string, unknown>, newAssignee?: Actor): boolean`:
  - A member may edit only their own task, and only the `status` key.
  - A head may edit only tasks in their department, and any reassignment must stay in that department.
  - The secretariat may edit anything.
- `canDeleteTask(actor, task)`: head (in their department) or secretariat.
- `canViewLog(actor, log, logOwner: Actor)`.
- `canManageStaff(actor)`: secretariat only.
- `visibleScope(actor): {kind:"all"} | {kind:"department", department} | {kind:"self", id}`.

Steps:
- [ ] Step 1: Write tests covering the permissions table, one assertion per cell, plus the Review Focus cases:
  - Head, other-department task → `canEditTask` false.
  - Head reassigning to another department → false.
  - Member patch `{status:"done", title:"x"}` → false.
  - Member patch `{status:"done"}` on own task → true.
- [ ] Step 2: `npm test`: FAIL.
- [ ] Step 3: Implement.
- [ ] Step 4: `npm test`: PASS.
- [ ] Step 5: Commit `feat(staff): types and permission rules`.

### Task 4: Database migration, repository, and staff sessions

**Files:**
- Create: `supabase/migrations/20261218_staff_dashboard.sql`, `src/lib/staff/db.ts` (server-only), `src/lib/staff/session.ts`.

**SQL:**
- The four tables from the spec, with snake_case columns, `uuid default gen_random_uuid()`, `check` constraints on the enums, and `on delete cascade` from comments to tasks.
- Indexes on `staff_tasks(assignee_id)`, `(department)`, `(status)`, and `staff_work_logs(staff_id, work_date desc)`.
- `enable row level security` on all four tables, with a policy giving `service_role` full access only.

**Interfaces — Produces** (`db.ts`, maps snake_case to camelCase types):
- `getMemberByUsername(u): Promise<(StaffMember & {passcodeHash:string}) | null>`, `getMember(id)`, `listMembers()`.
- `createMember(input: {username,name,role,department,title,passcodeHash})`, `updateMember(id, patch)`.
- `listTasks(scope: ReturnType<typeof visibleScope>, filters?: {eventSlug?, assigneeId?, status?})`, `getTask(id)`, `createTask(input)`, `updateTask(id, patch)`.
  - `updateTask` sets `updated_at`, and sets `completed_at` when status becomes `done` (cleared otherwise).
- `deleteTask(id)`.
- `listComments(taskId)`, `addComment(taskId, authorId, body)`.
- `listLogs(scope, filters?: {staffId?, eventSlug?})`, `createLog(input)`, `deleteLog(id)`.
  - A department scope resolves through member ids in that department.

(`session.ts`):
- `STAFF_COOKIE = "athena_staff"`, `createStaffSessionCookie(member): string` (cookie header value).
- `resolveSession(request): Promise<StaffMember | null>`: verifies the token, then loads the member, and returns null if missing or `active === false`.
- `clearStaffCookie(): string`.

Steps:
- [ ] Step 1: Write the SQL and run it in the Supabase SQL editor. This is a user action, unless the session can reach Postgres. Verify with `select count(*) from staff_members` → 0.
- [ ] Step 2: Implement `db.ts` with its own `createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)`. It throws `"Staff database not configured"` if env is missing, and `import "server-only"` is not used (no package).
- [ ] Step 3: Implement `session.ts`.
- [ ] Step 4: `npx tsc --noEmit` is clean.
- [ ] Step 5: Commit `feat(staff): schema, repository and session resolution`.

### Task 5: Staff API routes and CSV export

**Files:**
- Create: `src/lib/staff/csv.ts`, `tests/staff-csv.test.mjs`, `src/lib/staff/http.ts` (`requireStaff(request)` returning `{member}` or a 401 `NextResponse`).
- Routes:
  - `src/app/api/staff/session/route.ts`: POST login `{username, passcode}`, GET me, DELETE logout.
  - `src/app/api/staff/tasks/route.ts`: GET list with query `event`, `assignee`, `status`; POST create.
  - `src/app/api/staff/tasks/[id]/route.ts`: PATCH, DELETE.
  - `src/app/api/staff/tasks/[id]/comments/route.ts`: GET, POST.
  - `src/app/api/staff/logs/route.ts`: GET, POST.
  - `src/app/api/staff/logs/[id]/route.ts`: DELETE (own log, or secretariat).
  - `src/app/api/staff/members/route.ts`: GET is open to all signed-in users and returns id, name, role, department and title, for assignee pickers. POST create is secretariat only and returns the generated passcode once.
  - `src/app/api/staff/members/[id]/route.ts`: PATCH for role, department, title, active, and `resetPasscode: true`, which returns the new passcode. Secretariat only.
  - `src/app/api/staff/export/route.ts`: `?type=tasks|logs` returns `text/csv` with a scope-filtered attachment.

**Interfaces — Produces:** `toCsv(headers: string[], rows: (string|number|null)[][]): string` (RFC 4180 quoting, CRLF line endings).

Steps:
- [ ] Step 1: Write CSV tests: values containing `,`, `"` and `\n` are quoted with doubled quotes; null becomes empty; there are 3 rows plus the header.
- [ ] Step 2: `npm test` FAIL. Implement `csv.ts`. Then `npm test` PASS.
- [ ] Step 3: Implement the routes. Each one:
  - Calls `requireStaff`.
  - Validates the body with zod (title 1–200, summary 1–2000, hours 0–24, link must be a URL or empty, username `^[a-z0-9._-]{2,32}$`).
  - Checks the Task 3 permission functions, and returns 403 with `{error}` on denial.
  - Login is rate-tolerant: it returns the same 401 message for an unknown username and for a wrong passcode.
- [ ] Step 4: `npx tsc --noEmit` is clean.
- [ ] Step 5: Commit `feat(staff): API routes and CSV export`.

### Task 6: Seed script

**Files:** Create `scripts/seed-staff.ts`. Modify `package.json` (`"staff:seed": "npx tsx scripts/seed-staff.ts"`).

- [ ] Step 1:
  - Read the `athena-summit` team from `src/data/events.ts`.
  - Map roles: Founder, President, Secretary General, Director General, Chief Advisor and Advisor → `secretariat`, department `Secretariat`. Anything else → `head`, with the department set to the title minus a leading `USG ` / `Head of `.
  - Build the username from the lowercase first name, suffixed with a number on collision.
  - Skip usernames that already exist.
  - Print a `name | username | passcode` table.
  - Load `.env.local` via `process.loadEnvFile`.
- [ ] Step 2: Run `npm run staff:seed` and expect 15 rows printed. A rerun prints "0 created".
- [ ] Step 3: Commit `feat(staff): seed script for Summit team`.

### Task 7: Staff UI

**Files:**
- Create:
  - `src/app/staff/login/page.tsx`
  - `src/app/staff/page.tsx` (shell: session gate, header with name/role, sign out, tabs)
  - `src/components/staff/MyWork.tsx` (my tasks grouped by status, change status, comments drawer, quick "Log work" form and my recent logs)
  - `src/components/staff/TeamBoard.tsx` (heads+: per-person counts open/overdue/done; task table with filters event/department/person/status; create/edit task modal; CSV export buttons)
  - `src/components/staff/ActivityFeed.tsx` (heads+: logs in scope, newest first, filter by person/event)
  - `src/components/staff/MembersAdmin.tsx` (secretariat: list, add member, change role/department, deactivate/reactivate, reset passcode with one-time reveal)
  - `src/components/staff/TaskModal.tsx`
  - `src/components/staff/api.ts` (typed fetch helpers, 401 → redirect `/staff/login`)
- Modify: `src/components/layout/SiteChrome.tsx` (add `/staff` to standalone paths).

Rules: a task is overdue when `dueDate < today && status !== "done"`, and is shown in red. Tabs not allowed for the role are not rendered.

- [ ] Step 1: Build the components.
- [ ] Step 2: `npm run lint` and `npx tsc --noEmit` are clean.
- [ ] Step 3: Manual run (`npm run dev`), checking each in turn:
  - Log in as the seeded secretariat, create a task for a head, and log in as that head (separate browser profile or after sign out).
  - The head sees the task, marks it In progress, comments, and logs 2h of work.
  - The secretariat sees it in Activity, and CSV export downloads.
  - The secretariat deactivates a member, whose session then gets 401.
- [ ] Step 4: Commit `feat(staff): staff dashboard UI`.

### Task 8: Final verification
- [ ] `npm test`, `npm run lint` and `npm run build` all pass.
- [ ] `grep -r ashweasly src` is empty.
- [ ] List the deployment steps for the user: env vars, run the migration, run the seed.
