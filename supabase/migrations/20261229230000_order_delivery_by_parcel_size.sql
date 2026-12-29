-- Delivery by parcel size, free above ₹1,999 (owner, 29 December 2026).
-- Every product gets the weight a courier charges for when it is packed, in grams; place_order
-- adds them up. Keep the steps equal to shopDelivery in src/data/shop-ordering.ts (a test compares them).

alter table public.products
  add column parcel_grams integer not null default 500
  constraint products_parcel_grams_check check (parcel_grams between 1 and 50000);

-- Starting estimates from src/data/parcel-weights.ts. updated_at is left alone: the listings did not change.
alter table public.products disable trigger products_touch_updated_at;
update public.products p set parcel_grams = w.grams
from (values
  ('curated-hamper', 400),
  ('the-happiness-box', 400),
  ('pichwai-jar-gift-combo', 700),
  ('rakhii-hamper', 400),
  ('grace-gift-bag', 800),
  ('elegant-glow-gift-box', 850),
  ('blush-bloom-gift-box', 850),
  ('customized-black-photo-frame', 300),
  ('handmade-aipan-spiritual-decor', 300),
  ('ram-naam-frame', 400),
  ('customised-a4-photo-frame', 850),
  ('om-aipan-wall-decor', 850),
  ('om-aipan-wall-decor-90366ff1', 850),
  ('handmade-ganesh-aipan-wall-decor', 850),
  ('ganesh-aipan-wall-hanging', 850),
  ('handmade-aipan-wall-decor-with-pichora-background', 1750),
  ('maa-durga-aipan-frame', 1750),
  ('golu-devta-aipan-frame', 2500),
  ('handmade-om-aipan-wall-frame', 3400),
  ('traditional-pahadi-jwellery-display-frame', 4500),
  ('personalized-arcylic-fridge-magnet-without-stand', 80),
  ('personalized-arcylic-fridge-magnet-with-stand', 100),
  ('pahadi-happy-couple-fridge-magnet', 60),
  ('i-uttarakhand-fridge-magnet', 60),
  ('gloss-fridge-magnet', 60),
  ('shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor', 400),
  ('traditional-aipan-art-wall-hanging', 400),
  ('maa-durga-aipan-art-decor', 400),
  ('golu-devta-aipan-art-decor', 400),
  ('neem-karoli-baba-ji-aipan-art-decor', 400),
  ('mata-rani-aipan-art-decor', 400),
  ('handcrafted-aipan-mirror', 800),
  ('aipan', 850),
  ('neem-karoli-baba-ji-aipan-art-wall-hanging', 850),
  ('shree-lakshmi-ganesh-bandarwar', 800),
  ('lotus-bandarwar', 800),
  ('subh-labh-bandarwar', 800),
  ('shrinathji-bandarwar', 800),
  ('aipan-chowki', 3400),
  ('handmade-pahadi-keychain-pahadi-chhora', 30),
  ('pahadi-girl-mdf-keychain', 30),
  ('pahadi-girl-keychain', 30),
  ('meri-pahadan-keychain-pahadi-keychain', 30),
  ('pahadi-ladka-keychain', 30),
  ('lord-hanuman-keychain', 30),
  ('guardian-bell-keychain', 60),
  ('pahadi-couple-keychain', 30),
  ('i-uttarakhand-couple-keychain', 30),
  ('mantra-chant-counter', 40),
  ('roli-chawal', 40),
  ('tea-light-candle', 40),
  ('dulhe-ki-cute-bhanji-wedding-badge', 25),
  ('dulhe-ke-jijaji-weeding-badge', 25),
  ('dulhe-ki-bhn-weeding-badge', 25),
  ('handmade-rakhi', 25),
  ('wedding-brooch-collection', 25),
  ('handmade-flower-scented-candle', 80),
  ('big-t-light-candle', 80),
  ('set-of-2-om-mandir-bells', 150),
  ('premium-ittar', 60),
  ('barati-badge-female-design', 80),
  ('bride-squad-badge-brooch', 80),
  ('barati-badge', 100),
  ('ram-lalla-dashboard-idol', 250),
  ('srinath-ji-potli-bags', 150),
  ('silver-ram-darbar-frame-tulsii-combo-pack', 350),
  ('3-layer-lotus-brass-diya', 400),
  ('aipan-art-steel-pooja-thali', 400),
  ('traditional-pahadi-topi', 200),
  ('handmade-aipan-canvas-bag', 250),
  ('hanuman-chalisa-chanting-box-with-10-devotional-bhajans', 400),
  ('customised-aipan-nameplate', 800),
  ('heart-harmony-couple-mug-hamper', 850),
  ('customised-chocolate-cover-for-gifting-set-of-25', 850),
  ('karwa-chauth-pooja-set', 1750),
  ('sauf-cones-set-of-25', 1750),
  ('dry-fruit-potli-set-of-25', 1750)
) as w(slug, grams)
where p.slug = w.slug;
alter table public.products enable trigger products_touch_updated_at;

-- The same function as before; only the delivery line and the weights it needs are new.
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

    subtotal := subtotal + product.price * quantity;
    grams := grams + product.parcel_grams::bigint * quantity;
    priced := priced || jsonb_build_array(jsonb_build_object(
      'productId', product.id, 'name', product.name, 'price', product.price, 'quantity', quantity, 'request', request));
  end loop;

  delivery := case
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
