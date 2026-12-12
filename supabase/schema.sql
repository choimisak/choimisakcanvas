create table if not exists public.canvas_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.canvas_projects enable row level security;

create policy "Users can view their own canvas projects"
  on public.canvas_projects for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users can create their own canvas projects"
  on public.canvas_projects for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users can update their own canvas projects"
  on public.canvas_projects for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own canvas projects"
  on public.canvas_projects for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

create or replace function public.set_canvas_project_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_canvas_project_updated_at
before update on public.canvas_projects
for each row execute function public.set_canvas_project_updated_at();

grant select, insert, update, delete on public.canvas_projects to authenticated;
