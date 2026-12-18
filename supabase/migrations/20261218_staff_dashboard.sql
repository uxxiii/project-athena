-- Project Athena — Staff Dashboard
-- Run once in the Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  username text not null unique check (username ~ '^[a-z0-9._-]{2,32}$'),
  name text not null,
  role text not null default 'member' check (role in ('secretariat', 'head', 'member')),
  department text not null default '',
  title text not null default '',
  passcode_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.staff_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  event_slug text,
  department text not null default '',
  assignee_id uuid not null references public.staff_members(id),
  created_by uuid not null references public.staff_members(id),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.staff_task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.staff_tasks(id) on delete cascade,
  author_id uuid not null references public.staff_members(id),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.staff_work_logs (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff_members(id),
  task_id uuid references public.staff_tasks(id) on delete set null,
  event_slug text,
  summary text not null,
  hours numeric(5, 2) not null default 0 check (hours >= 0 and hours <= 24),
  link text,
  work_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_staff_tasks_assignee on public.staff_tasks(assignee_id);
create index if not exists idx_staff_tasks_department on public.staff_tasks(department);
create index if not exists idx_staff_tasks_status on public.staff_tasks(status);
create index if not exists idx_staff_comments_task on public.staff_task_comments(task_id, created_at);
create index if not exists idx_staff_logs_staff_date on public.staff_work_logs(staff_id, work_date desc);

-- Lock everything down: only the server (service_role) may touch these tables.
alter table public.staff_members enable row level security;
alter table public.staff_tasks enable row level security;
alter table public.staff_task_comments enable row level security;
alter table public.staff_work_logs enable row level security;

do $$
declare t text;
begin
  foreach t in array array['staff_members', 'staff_tasks', 'staff_task_comments', 'staff_work_logs'] loop
    if not exists (
      select 1 from pg_policies where tablename = t and policyname = 'service_role full access'
    ) then
      execute format(
        'create policy "service_role full access" on public.%I for all to service_role using (true) with check (true)',
        t
      );
    end if;
  end loop;
end $$;
