-- New Year offer (owner, 1 January 2027): 5% off every piece until 3 January ends in India.
-- place_order prices each order itself, so it takes the same 5% off as the shop, in whole rupees.
-- Delivery is free above ₹1,899 meanwhile (₹1,999 less 5%), so the offer never costs anyone their free delivery.
-- Keep equal to shopOffer in src/lib/shop-offer.ts (a test compares them). It ends by itself; nothing to undo.
-- The same function as before; only the offer, unit_price and the extra delivery line are new.
create or replace function public.place_order(p_items jsonb, p_customer jsonb, p_secret text)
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
  grams bigint := 0;
  occasion date;
  buyer_phone text := p_customer ->> 'phone';
  follower text := nullif(p_customer ->> 'instagram', '');
  attempt uuid := nullif(p_customer ->> 'requestKey', '')::uuid;
  source text := nullif(p_customer ->> 'source', '');
  -- New Year offer: 5% off every piece until midnight in India as 3 January 2027 ends.
  offer boolean := pg_catalog.now() < timestamptz '2027-01-04 00:00:00+05:30';
  unit_price numeric(10, 2);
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

    select p.id, p.name, p.price, p.parcel_grams, p.is_available into product
    from public.products p where p.id = product_id and p.is_published;
    if not found then
      raise exception 'A product is no longer available. Refresh your cart and try again.' using errcode = 'P0001';
    end if;
    if product.is_available is false then
      raise exception '% is out of stock.', product.name using errcode = 'P0001';
    end if;

    unit_price := case when offer then round(product.price * 95 / 100) else product.price end;
    subtotal := subtotal + unit_price * quantity;
    grams := grams + product.parcel_grams::bigint * quantity;
    priced := priced || jsonb_build_array(jsonb_build_object(
      'productId', product.id, 'name', product.name, 'price', unit_price, 'quantity', quantity, 'request', request));
  end loop;

  delivery := case
    when offer and subtotal > 1899 then 0
    when subtotal > 1999 then 0
    when grams <= 500 then 100
    when grams <= 1000 then 150
    when grams <= 2000 then 200
    when grams <= 3000 then 250
    when grams <= 5000 then 300
    else 450 end;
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
