# Athena Staff Dashboard + Admin Auth Fix — Design

Date: 2026-12-18 · Status: approved in conversation

## Why
Project Athena runs several events back to back (Masterclass live now, WSDC in Jan, Summit just ended). Work is tracked in chats. Leadership wants one place to assign work to USGs and members, and to see what everyone has done. Separately, the existing `/admin` panel is not secure: the password is hard-coded in client code and the `/api/admin/*` routes don't check auth at all.

## Goals
- `/staff`: a dashboard where each staff member signs in with their own username and passcode.
- Members see their assigned tasks, update the status (To do → In progress → Done), comment on tasks, and log work (what they did, hours, optional link, optional task and event).
- Heads (USGs) also assign tasks to members of their own department and see that department's tasks and logs.
- The Secretariat (and Advisors) sees and assigns everything, manages staff (add, deactivate, set role and department, reset passcode), and exports tasks and logs to CSV.
- Overview for leads: open, overdue and done counts per person, plus a recent activity feed. Filters by event, department and person.
- Admin fix: move the admin password to an env var and check it on the server. Protect every admin API with a signed httpOnly session cookie.

## Non-goals
- Notifications (email or WhatsApp), file uploads (links only), time tracking beyond hours entered by hand, and a mobile app.
- Changing the public site.

## Anti-goals
- Any secret or passcode readable from client code.
- Members seeing work outside their scope.
- Breaking the existing chair-scoring and admin workflows.

## Approach (decided)
**Options considered:** (a) proper Supabase tables plus server-side session auth; (b) one JSON blob in a magic `registrations` row, like Review and Scorecard; (c) a third-party tool (Notion/Trello). We picked **(a)**. Tasks and logs grow and need filtering, a single-blob store has write races, and the team wants this inside the site.

### Data (Supabase, new migration)
- `staff_members`: id uuid, username (unique, lowercase), name, role (`secretariat` | `head` | `member`), department text, title text, passcode_hash, active bool, created_at.
- `staff_tasks`: id uuid, title, description, event_slug (nullable), department, assignee_id → staff_members, created_by → staff_members, priority (`low` | `medium` | `high` | `urgent`), status (`todo` | `in_progress` | `done`), due_date date (nullable), created_at, updated_at, completed_at.
- `staff_task_comments`: id, task_id, author_id, body, created_at.
- `staff_work_logs`: id, staff_id, task_id (nullable), event_slug (nullable), summary, hours numeric, link (nullable), work_date date, created_at.
- RLS is enabled with no anon policies. All access goes through Next.js API routes using the service role key.

### Auth
- Passcodes are hashed with Node `crypto.scrypt` (random salt).
- Sessions are an HMAC-SHA256 signed cookie (`SESSION_SECRET` env) carrying the staff id, role and expiry (14 days). The cookie is httpOnly, secure, and sameSite=lax. Staff and admin use separate cookies.
- Every `/api/staff/*` handler loads the session, re-reads the member (must still be active), and applies the permission rules. Permission logic lives in one pure module and has unit tests.
- Admin: `ADMIN_PASSWORD` env. `POST /api/admin/login` checks it on the server and sets the `athena_admin` cookie. `/api/admin/*`, plus the admin actions on scorecard, cash-prize and review, require that cookie. The hard-coded `"ashweasly"` is removed everywhere. If the env var is unset, admin login is disabled. It does not fall back to a default.

### Permissions
| Action | member | head | secretariat |
|---|---|---|---|
| See tasks | own | own + department | all |
| Create/assign task | — | to own department | anyone |
| Edit/delete task | status only (own) | dept tasks | all |
| Comment | on visible tasks | visible | all |
| Log work | own | own | own |
| See logs | own | own + dept | all |
| Manage staff | — | — | yes |

### Bootstrap
`scripts/seed-staff.ts` seeds the Summit team from `src/data/events.ts`:
- Founder, President, SG, DG and Advisors become `secretariat`.
- USGs and Heads become `head`, with department set from their title.
- Each person gets a generated passcode. The script prints them once so leadership can share them. It skips existing usernames.

### UI
- `/staff/login`, then `/staff` with tabs: My Work · Team (heads+) · Activity (heads+) · Members (secretariat).
- Matches the site's dark, gold neo-brutal style (the existing `Button`/`Input` components and colours). The site chrome (navbar/footer) is hidden on `/staff`, as it is on `/admin`.

## Left to the builder
Component breakdown, exact copy, CSV column order, and empty states.

## Deployment notes
The new env vars `ADMIN_PASSWORD` and `SESSION_SECRET` must be set in Vercel. Run the migration SQL in Supabase, then run the seed script once. Choose a new admin password, because the old one is in git history.
