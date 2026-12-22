begin;

create table public.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  full_name text, business_name text, phone text, gstin text, upi_id text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key references auth.users on delete cascade,
  currency text not null default 'INR',
  date_format text not null default 'DD/MM/YYYY',
  timezone text not null default 'Asia/Kolkata',
  theme text not null default 'light' check (theme in ('light','dark','system')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (btrim(name) <> ''),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (user_id, name), unique (id, user_id)
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (btrim(name) <> ''),
  company text, email text, phone text, whatsapp text, website text,
  category text, address text, source text, gstin text, notes text,
  status text not null default 'active' check (status in ('active','inactive','completed','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (btrim(name) <> ''),
  company text, email text, phone text, source text, notes text,
  service_id uuid, converted_client_id uuid,
  budget numeric(12,2) check (budget >= 0),
  follow_up_on date,
  status text not null default 'new' check (status in
    ('new','contacted','qualified','proposal_sent','negotiation','won','lost')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (service_id, user_id) references public.services (id, user_id) on delete set null (service_id),
  foreign key (converted_client_id, user_id) references public.clients (id, user_id)
);

create table public.interactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid, lead_id uuid,
  channel text not null check (channel in ('call','email','whatsapp','meeting','other')),
  summary text not null,
  happened_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (num_nonnulls(client_id, lead_id) = 1),
  foreign key (client_id, user_id) references public.clients (id, user_id) on delete cascade,
  foreign key (lead_id, user_id) references public.leads (id, user_id) on delete cascade
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid not null, service_id uuid,
  title text not null check (btrim(title) <> ''),
  description text, notes text,
  budget numeric(12,2) check (budget >= 0),
  start_date date, deadline date,
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  status text not null default 'planning' check (status in
    ('planning','not_started','in_progress','on_hold','review','completed','cancelled')),
  progress_override smallint check (progress_override between 0 and 100),
  archived_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (deadline >= start_date),
  foreign key (client_id, user_id) references public.clients (id, user_id),
  foreign key (service_id, user_id) references public.services (id, user_id) on delete set null (service_id)
);

create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  project_id uuid not null,
  title text not null, due_date date, completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, project_id, user_id),
  foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  project_id uuid, milestone_id uuid,
  title text not null check (btrim(title) <> ''),
  description text, due_date date, completed_at timestamptz,
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  status text not null default 'todo' check (status in ('todo','in_progress','review','completed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (milestone_id is null or project_id is not null),
  foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade,
  foreign key (milestone_id, project_id, user_id)
    references public.project_milestones (id, project_id, user_id) on delete set null (milestone_id)
);

create table public.subtasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  task_id uuid not null,
  title text not null, is_done boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (task_id, user_id) references public.tasks (id, user_id) on delete cascade
);

create index on public.clients (user_id, status);
create index on public.leads (user_id, follow_up_on);
create index on public.interactions (client_id);
create index on public.interactions (lead_id);
create index on public.projects (user_id, status);
create index on public.projects (client_id);
create index on public.project_milestones (project_id);
create index on public.tasks (user_id, due_date);
create index on public.tasks (project_id);
create index on public.subtasks (task_id);

create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','user_settings','services','clients','leads','interactions',
    'projects','project_milestones','tasks','subtasks'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy own_rows on public.%I for all to authenticated
      using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create trigger set_updated_at before update on public.%I
      for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id) values (new.id);
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

commit;
