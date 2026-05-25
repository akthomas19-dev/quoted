create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  author text,
  description text,
  created_at timestamptz not null default now()
);

-- Allow public read/write (no auth for this app)
alter table quotes enable row level security;

create policy "Allow all" on quotes
  for all
  using (true)
  with check (true);
