-- Makes the total the database charges the same as the total the shop shows.
--
-- 1. An order of only keychains pays the keychain delivery charge (₹80), which
--    is already inside every keychain's shown price, not the general ₹100.
-- 2. The Parivaar (Instagram follower) price now works at checkout: 10% off the
--    products, never off delivery. Sneha checks the username before confirming.
--
-- 3. Orders and payment details are accepted only from the shop's own server.
--    The public key is visible in every browser, so on its own it must not be
--    enough: the server also sends a secret (ORDER_API_SECRET) whose hash is
--    kept in private.order_settings. Until a hash is stored, nothing is accepted.
-- 4. A payment needs a screenshot or a 12-digit UPI reference. Neither can be
--    used for a second order.
-- 5. A repeated request (double tap, weak signal) returns the same order.
-- 6. Without accounts, a buyer finds an order again with its number and their
--    mobile number (find_order), with a limit on wrong guesses.
--
-- Keep in step with src/data/shop-ordering.ts and src/lib/parivaar-offer.ts.
-- Free delivery is decided on the product total before the follower discount.

alter table public.orders
  add column discount numeric(10, 2) not null default 0 check (discount >= 0 and discount <= subtotal),
  add column instagram_handle text check (instagram_handle is null or instagram_handle ~ '^[A-Za-z0-9._]{1,30}$'),
  -- One checkout attempt, so a retry can't create a second order.
  add column request_key uuid unique,
  -- A keyed hash of the sender's network address, only to limit repeated orders.
  add column source_hash text check (source_hash is null or source_hash ~ '^[0-9a-f]{32}$'),
  add column confirmed_at timestamptz,
  -- Sneha looked and the money wasn't there; the customer is asked to check and send it again.
  add column payment_problem boolean not null default false,
  -- What the customer's own device read on the screenshot (app, amount, time). A help for Sneha, not proof.
  add column payment_reading jsonb check (payment_reading is null or (jsonb_typeof(payment_reading) = 'object' and length(payment_reading::text) <= 600)),
  -- The screenshot file's SHA-256, so one picture can't pay for two orders.
  add column proof_fingerprint text check (proof_fingerprint is null or proof_fingerprint ~ '^[0-9a-f]{64}$'),
  add column courier text check (courier is null or length(courier) between 2 and 60),
  add column tracking_number text check (tracking_number is null or tracking_number ~ '^[A-Za-z0-9-]{4,40}$'),
  -- The last status Sneha opened a WhatsApp message about, so nobody is left untold.
  add column customer_told text;

alter table public.orders drop constraint orders_upi_reference_check;
alter table public.orders add constraint orders_upi_reference_check
  check (upi_reference is null or (upi_reference ~ '^[0-9]{12}$' and upi_reference !~ '^(.)\1{11}$'));
create unique index orders_upi_reference_key on public.orders (upi_reference) where upi_reference is not null;
create unique index orders_proof_fingerprint_key on public.orders (proof_fingerprint) where proof_fingerprint is not null;
create index orders_source_created_at_idx on public.orders (source_hash, created_at desc);

create table private.order_settings (
  only_row boolean primary key default true check (only_row),
  secret_hash text not null check (secret_hash ~ '^[0-9a-f]{64}$')
);
alter table private.order_settings enable row level security;
revoke all on private.order_settings from public, anon, authenticated;

create function private.check_order_secret(p_secret text)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from private.order_settings s
    where s.secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  ) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
end;
$$;
revoke all on function private.check_order_secret(text) from public, anon, authenticated;

alter table public.orders drop constraint orders_check;
alter table public.orders add constraint orders_total_check check (total = subtotal - discount + delivery);

drop function public.place_order(jsonb, jsonb);
create function public.place_order(p_items jsonb, p_customer jsonb, p_secret text)
returns table (id uuid, number bigint, total numeric)
language plpgsql
security definer
set search_path = ''
as $$
declare
  line jsonb;
  product record;
  quantity integer;
  request text;
  priced jsonb := '[]'::jsonb;
  seen uuid[] := '{}';
  product_id uuid;
  subtotal numeric(10, 2) := 0;
  discount numeric(10, 2) := 0;
  delivery numeric(10, 2);
  only_keychains boolean := true;
  occasion date;
  buyer_phone text := p_customer ->> 'phone';
  follower text := nullif(p_customer ->> 'instagram', '');
  attempt uuid := nullif(p_customer ->> 'requestKey', '')::uuid;
  source text := nullif(p_customer ->> 'source', '');
begin
  perform private.check_order_secret(p_secret);
  if attempt is not null then
    -- Two copies of one request wait for each other here, then share the order.
    perform pg_advisory_xact_lock(hashtextextended(attempt::text, 0));
    return query select o.id, o.number, o.total from public.orders o where o.request_key = attempt;
    if found then return; end if;
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Add products to your cart before checking out.' using errcode = 'P0001';
  end if;
  if buyer_phone is null or buyer_phone !~ '^[6-9][0-9]{9}$' then
    raise exception 'Enter a 10-digit Indian mobile number.' using errcode = 'P0001';
  end if;
  if follower is not null and follower !~ '^[A-Za-z0-9._]{1,30}$' then
    raise exception 'Check your Instagram username, or remove the follower price.' using errcode = 'P0001';
  end if;
  -- At most 5 orders an hour for one number, 10 from one connection, and 200 in all.
  if (select count(*) from public.orders o where o.phone = buyer_phone and o.created_at > pg_catalog.now() - interval '1 hour') >= 5
     or (source is not null and (select count(*) from public.orders o where o.source_hash = source and o.created_at > pg_catalog.now() - interval '1 hour') >= 10)
     or (select count(*) from public.orders o where o.created_at > pg_catalog.now() - interval '1 hour') >= 200 then
    raise exception 'Too many orders were placed just now. Please wait a little, or message Sneha on WhatsApp.' using errcode = 'P0001';
  end if;

  for line in select * from jsonb_array_elements(p_items) loop
    begin
      product_id := (line ->> 'productId')::uuid;
      quantity := (line ->> 'quantity')::integer;
    exception when others then
      raise exception 'An item in your cart is invalid. Update your cart and try again.' using errcode = 'P0001';
    end;
    if product_id = any(seen) or quantity is null or quantity not between 1 and 999 then
      raise exception 'An item quantity is invalid. Update your cart and try again.' using errcode = 'P0001';
    end if;
    seen := seen || product_id;
    request := left(coalesce(line ->> 'request', ''), 250);

    select p.id, p.name, p.price, p.category, p.is_available into product
    from public.products p where p.id = product_id and p.is_published;
    if not found then
      raise exception 'A product is no longer available. Refresh your cart and try again.' using errcode = 'P0001';
    end if;
    if product.is_available is false then
      raise exception '% is out of stock.', product.name using errcode = 'P0001';
    end if;

    subtotal := subtotal + product.price * quantity;
    only_keychains := only_keychains and product.category = 'Keychains';
    priced := priced || jsonb_build_array(jsonb_build_object(
      'productId', product.id, 'name', product.name, 'price', product.price, 'quantity', quantity, 'request', request));
  end loop;

  delivery := case when subtotal >= 1799 then 0 when only_keychains then 80 else 100 end;
  -- Whole rupees, as the shop shows it: the buyer pays round(90%).
  if follower is not null then
    discount := subtotal - round(subtotal * 90 / 100);
  end if;

  begin
    occasion := nullif(p_customer ->> 'occasionDate', '')::date;
  exception when others then
    raise exception 'Choose a valid occasion date, or leave it empty.' using errcode = 'P0001';
  end;

  return query
  insert into public.orders as o (customer_name, phone, email, address, city, state, pincode, occasion_date, notes, items, subtotal, discount, delivery, total, instagram_handle, request_key, source_hash)
  values (
    p_customer ->> 'name', buyer_phone, nullif(p_customer ->> 'email', ''), p_customer ->> 'address', p_customer ->> 'city',
    p_customer ->> 'state', p_customer ->> 'pincode', occasion, nullif(p_customer ->> 'notes', ''),
    priced, subtotal, discount, delivery, subtotal - discount + delivery, follower, attempt, source)
  returning o.id, o.number, o.total;
end;
$$;

revoke all on function public.place_order(jsonb, jsonb, text) from public;
grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;

-- The order page also shows the follower discount. A changed result needs a new function.
drop function public.get_order(uuid);
create function public.get_order(p_id uuid)
returns table (
  number bigint, status text, created_at timestamptz, customer_name text, city text, pincode text,
  items jsonb, subtotal numeric, delivery numeric, total numeric, payment_submitted boolean, discount numeric,
  upi_reference text, payment_submitted_at timestamptz, confirmed_at timestamptz, payment_problem boolean,
  courier text, tracking_number text)
language sql
stable
security definer
set search_path = ''
as $$
  select o.number, o.status, o.created_at, o.customer_name, o.city, o.pincode,
         o.items, o.subtotal, o.delivery, o.total, (o.upi_reference is not null or o.payment_proof is not null), o.discount,
         o.upi_reference, o.payment_submitted_at, o.confirmed_at, o.payment_problem, o.courier, o.tracking_number
  from public.orders o where o.id = p_id;
$$;
revoke all on function public.get_order(uuid) from public;
grant execute on function public.get_order(uuid) to anon, authenticated;

-- Payment details: a screenshot, a 12-digit reference, or both.
drop function public.submit_order_payment(uuid, text, text);
create function public.submit_order_payment(p_id uuid, p_reference text, p_proof text, p_reading jsonb, p_fingerprint text, p_secret text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  result text;
  reference text := nullif(p_reference, '');
  proof text := nullif(p_proof, '');
  broken text;
begin
  perform private.check_order_secret(p_secret);
  if reference is null and proof is null then
    raise exception 'Add your payment screenshot, or type the UPI reference number.' using errcode = 'P0001';
  end if;
  if reference is not null and (reference !~ '^[0-9]{12}$' or reference ~ '^(.)\1{11}$') then
    raise exception 'Enter the 12-digit UPI reference number exactly as your payment app shows it.' using errcode = 'P0001';
  end if;
  if proof is not null and (
    split_part(proof, '/', 1) <> p_id::text
    or not exists (select 1 from storage.objects s where s.bucket_id = 'payment-proofs' and s.name = proof)
  ) then
    raise exception 'Your screenshot did not finish uploading. Please choose it again.' using errcode = 'P0001';
  end if;

  begin
    update public.orders o
    set upi_reference = reference, payment_proof = proof, payment_problem = false,
        payment_reading = case when proof is not null then p_reading end,
        proof_fingerprint = case when proof is not null then nullif(p_fingerprint, '') end,
        payment_submitted_at = pg_catalog.now(), status = 'payment_submitted'
    where o.id = p_id and o.status = 'awaiting_payment'
    returning o.status into result;
  exception when unique_violation then
    get stacked diagnostics broken = constraint_name;
    if broken = 'orders_proof_fingerprint_key' then
      raise exception 'This screenshot is already on another order. Add the screenshot of the payment for this order.' using errcode = 'P0001';
    end if;
    raise exception 'This UPI reference number is already on another order. Add the payment for this order, or message Sneha on WhatsApp.' using errcode = 'P0001';
  end;
  if result is null then
    select o.status into result from public.orders o where o.id = p_id;
    if result is null then
      raise exception 'This order could not be found.' using errcode = 'P0001';
    end if;
  end if;
  return result;
end;
$$;
revoke all on function public.submit_order_payment(uuid, text, text, jsonb, text, text) from public;
grant execute on function public.submit_order_payment(uuid, text, text, jsonb, text, text) to anon, authenticated;

-- Finding an order again without an account: its number and the mobile number on it.
create table private.order_lookups (
  source_hash text not null,
  order_number bigint not null,
  tried_at timestamptz not null default pg_catalog.now()
);
create index order_lookups_source_idx on private.order_lookups (source_hash, tried_at desc);
create index order_lookups_number_idx on private.order_lookups (order_number, tried_at desc);
alter table private.order_lookups enable row level security;
revoke all on private.order_lookups from public, anon, authenticated;

create function public.find_order(p_number bigint, p_phone text, p_source text, p_secret text)
returns table (id uuid, limited boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  source text := coalesce(nullif(p_source, ''), 'unknown');
  found_id uuid;
begin
  perform private.check_order_secret(p_secret);
  -- One guess at a time per connection, so parallel guesses can't slip past the count.
  perform pg_advisory_xact_lock(hashtextextended('find_order:' || source, 0));
  delete from private.order_lookups l where l.tried_at < pg_catalog.now() - interval '1 day';
  -- Only wrong guesses count: 10 an hour from one connection, 30 an hour against one order.
  if (select count(*) from private.order_lookups l where l.source_hash = source and l.tried_at > pg_catalog.now() - interval '1 hour') >= 10
     or (select count(*) from private.order_lookups l where l.order_number = p_number and l.tried_at > pg_catalog.now() - interval '1 hour') >= 30 then
    return query select null::uuid, true;
    return;
  end if;
  select o.id into found_id from public.orders o where o.number = p_number and o.phone = p_phone;
  if found_id is null then
    insert into private.order_lookups (source_hash, order_number) values (source, p_number);
  end if;
  return query select found_id, false;
end;
$$;
revoke all on function public.find_order(bigint, text, text, text) from public;
grant execute on function public.find_order(bigint, text, text, text) to anon, authenticated;

-- The whole order, for the messages the server sends to Sneha and the customer.
create function public.get_order_for_messages(p_id uuid, p_secret text)
returns setof public.orders
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.check_order_secret(p_secret);
  return query select * from public.orders o where o.id = p_id;
end;
$$;
revoke all on function public.get_order_for_messages(uuid, text) from public;
grant execute on function public.get_order_for_messages(uuid, text) to anon, authenticated;

-- Remember when Sneha confirmed the money, for the receipt.
create or replace function public.touch_orders_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  if new.status in ('confirmed', 'dispatched', 'delivered') and new.confirmed_at is null then
    new.confirmed_at := pg_catalog.now();
  elsif new.status in ('awaiting_payment', 'payment_submitted') then
    new.confirmed_at := null;
  end if;
  return new;
end;
$$;

-- The shop's page always sends a freshly drawn WebP of at most 1600 px, which also
-- drops anything hidden in the original file, such as where a photo was taken.
update storage.buckets set file_size_limit = 2097152, allowed_mime_types = array['image/webp'] where id = 'payment-proofs';

create or replace function public.order_accepts_payment_proof(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_name ~ '^[0-9a-f-]{36}/[0-9]{10,16}\.webp$'
  and exists (
    select 1 from public.orders o
    where o.id::text = split_part(p_name, '/', 1)
      and o.status = 'awaiting_payment'
      and o.created_at > pg_catalog.now() - interval '7 days'
  )
  and (
    select count(*) from storage.objects s
    where s.bucket_id = 'payment-proofs' and s.name like split_part(p_name, '/', 1) || '/%'
  ) < 5;
$$;
