-- 1. Create the licenses table
create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  status text not null default 'unused' check (status in ('unused', 'active', 'revoked')),
  device_hash text,
  buyer_ref text,
  created_at timestamptz not null default now(),
  activated_at timestamptz
);

-- 2. Lock down with Row Level Security (only backend/service-role can read/write)
alter table public.licenses enable row level security;

-- 3. Helper function to mint a unique single-use key in 1 click
-- Usage in Supabase SQL Editor: select public.mint_license('WhatsApp buyer name or phone');
create or replace function public.mint_license(p_buyer_ref text default null)
returns text
language plpgsql
security definer
as $$
declare
  new_code text;
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
  seg text;
begin
  loop
    new_code := 'FC';
    for s in 1..3 loop
      seg := '';
      for i in 1..4 loop
        seg := seg || substr(chars, floor(random() * length(chars) + 1)::int, 1);
      end loop;
      new_code := new_code || '-' || seg;
    end loop;

    begin
      insert into public.licenses (code, status, buyer_ref)
      values (new_code, 'unused', p_buyer_ref);
      return new_code;
    exception when unique_violation then
      -- Retry if code somehow collides
    end;
  end loop;
end;
$$;