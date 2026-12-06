-- Supabase SQL schema for Boundless Black 2 Pokédex
create table if not exists public.dex_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  pokemon_id integer not null check (pokemon_id between 1 and 1025),
  status text not null check (status in ('seen', 'caught')),
  updated_at timestamptz not null default now(),
  primary key (user_id, pokemon_id)
);

alter table public.dex_progress enable row level security;

create policy "Users can read their own progress"
on public.dex_progress for select
using (auth.uid() = user_id);

create policy "Users can insert their own progress"
on public.dex_progress for insert
with check (auth.uid() = user_id);

create policy "Users can update their own progress"
on public.dex_progress for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own progress"
on public.dex_progress for delete
using (auth.uid() = user_id);
