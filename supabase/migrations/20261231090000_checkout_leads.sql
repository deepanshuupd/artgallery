-- People who fill in their name and mobile number at checkout but leave before placing the order.
-- Asked for by the owner on 30 December 2026, so Sneha can message them and help them finish.
-- The checkout page tells the shopper that their details are saved for this. Rows go away when the
-- order is placed, and after 90 days in any case. Only this website's server can write them
-- (private.check_order_secret), and only the shop admin can read them.
create table public.checkout_leads (
  -- Made by the browser, one per checkout, so filling in more of the form updates the same row.
  id uuid primary key,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text check (char_length(email) <= 120),
  address text check (char_length(address) <= 300),
  city text check (char_length(city) <= 60),
  state text check (char_length(state) <= 60),
  pincode text check (pincode ~ '^[1-9][0-9]{5}$'),
  instagram_handle text check (instagram_handle ~ '^[A-Za-z0-9._]{1,30}$'),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 50 and pg_column_size(items) <= 40000),
  total numeric(10, 2) not null check (total >= 0),
  source_hash text check (source_hash ~ '^[0-9a-f]{32}$'),
  -- When Sneha opened the WhatsApp message to them.
  contacted_at timestamptz
);
create index checkout_leads_updated_at_idx on public.checkout_leads (updated_at desc);
create index checkout_leads_source_idx on public.checkout_leads (source_hash, created_at desc);

alter table public.checkout_leads enable row level security;
revoke all on public.checkout_leads from public, anon, authenticated;
grant select, delete on public.checkout_leads to authenticated;
grant update (contacted_at) on public.checkout_leads to authenticated;
create policy "Admin can read checkout leads" on public.checkout_leads
  for select to authenticated using ((select private.is_admin()));
create policy "Admin can mark checkout leads" on public.checkout_leads
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin can delete checkout leads" on public.checkout_leads
  for delete to authenticated using ((select private.is_admin()));

-- Returns false when too many arrive at once; the shopper is never stopped by this.
create function public.save_checkout_lead(p_key uuid, p_customer jsonb, p_items jsonb, p_total numeric, p_secret text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  source text := nullif(p_customer ->> 'source', '');
begin
  perform private.check_order_secret(p_secret);
  delete from public.checkout_leads l where l.updated_at < pg_catalog.now() - interval '90 days';
  -- New rows only: 10 an hour from one connection, 200 an hour in all.
  if not exists (select 1 from public.checkout_leads l where l.id = p_key)
     and ((source is not null and (select count(*) from public.checkout_leads l where l.source_hash = source and l.created_at > pg_catalog.now() - interval '1 hour') >= 10)
       or (select count(*) from public.checkout_leads l where l.created_at > pg_catalog.now() - interval '1 hour') >= 200) then
    return false;
  end if;
  insert into public.checkout_leads as l (id, customer_name, phone, email, address, city, state, pincode, instagram_handle, items, total, source_hash)
  values (p_key, p_customer ->> 'name', p_customer ->> 'phone', nullif(p_customer ->> 'email', ''), nullif(p_customer ->> 'address', ''),
    nullif(p_customer ->> 'city', ''), nullif(p_customer ->> 'state', ''), nullif(p_customer ->> 'pincode', ''),
    nullif(p_customer ->> 'instagram', ''), p_items, p_total, source)
  on conflict (id) do update set updated_at = pg_catalog.now(), customer_name = excluded.customer_name, phone = excluded.phone,
    email = excluded.email, address = excluded.address, city = excluded.city, state = excluded.state, pincode = excluded.pincode,
    instagram_handle = excluded.instagram_handle, items = excluded.items, total = excluded.total;
  return true;
end;
$$;
revoke all on function public.save_checkout_lead(uuid, jsonb, jsonb, numeric, text) from public;
grant execute on function public.save_checkout_lead(uuid, jsonb, jsonb, numeric, text) to anon, authenticated;

-- The order was placed, so there is nobody to chase.
create function public.finish_checkout_lead(p_key uuid, p_secret text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.check_order_secret(p_secret);
  delete from public.checkout_leads l where l.id = p_key;
end;
$$;
revoke all on function public.finish_checkout_lead(uuid, text) from public;
grant execute on function public.finish_checkout_lead(uuid, text) to anon, authenticated;
