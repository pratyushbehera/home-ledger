alter table public.assets
  add column category varchar(80),
  add column brand varchar(80),
  add column model varchar(120),
  add column serial varchar(120),
  add column retailer varchar(120),
  add column condition varchar(40),
  add column notes varchar(2000),
  add column purchased_on date check (purchased_on between date '0001-01-01' and date '9999-12-31'),
  add column price_minor bigint check (price_minor between 0 and 99999999999999),
  add column price_currency text,
  add constraint complete_price check ((price_minor is null) = (price_currency is null));

alter table public.homes
  add column currency_locked boolean not null default false,
  add constraint supported_currency check (currency in ('INR','USD','GBP','EUR'));

-- Only trusted trigger code may set the permanent lock, including for zero prices.
create function public.validate_purchase() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  h public.homes%rowtype;
begin
  select * into h from public.homes
    where id = new.home_id and owner_id = auth.uid() for update;
  if not found then raise insufficient_privilege; end if;
  if new.purchased_on > (now() at time zone h.timezone)::date then
    raise check_violation using message = 'Future purchase date';
  end if;
  if new.price_minor is not null then
    if new.price_currency is distinct from h.currency then
      raise check_violation using message = 'Currency changed';
    end if;
    if not h.currency_locked then
      update public.homes set currency_locked = true where id = h.id;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.validate_purchase() from public, anon, authenticated;
create trigger validate_purchase before insert or update of price_minor,price_currency,purchased_on
on public.assets for each row execute function public.validate_purchase();

create function public.keep_currency() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.currency_locked and new.currency <> old.currency then
    raise insufficient_privilege using message = 'Currency is locked';
  end if;
  return new;
end;
$$;
revoke all on function public.keep_currency() from public, anon, authenticated;
create trigger keep_currency before update of currency on public.homes
for each row execute function public.keep_currency();

-- Keep B2 owner policies and immutable home_id intact.
grant update(currency) on public.homes to authenticated;
grant insert(category,brand,model,serial,retailer,condition,notes,purchased_on,price_minor,price_currency),
 update(name,category,brand,model,serial,retailer,condition,notes,purchased_on,price_minor,price_currency)
 on public.assets to authenticated;
create index assets_recent on public.assets(home_id,created_at desc,id);
