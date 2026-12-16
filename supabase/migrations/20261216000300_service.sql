create table public.tasks (
 id uuid primary key default gen_random_uuid(),
 home_id uuid not null,
 asset_id uuid not null,
 title text not null check (char_length(btrim(title)) between 1 and 100),
 due_on date not null check (due_on between date '0001-01-01' and date '9999-12-31'),
 state text not null default 'open' check (state in ('open','done','cancelled')),
 predecessor_id uuid unique,
 created_at timestamptz not null default now(),
 unique(home_id,asset_id,id),
 foreign key(home_id,asset_id) references public.assets(home_id,id) on delete cascade,
 foreign key(home_id,asset_id,predecessor_id) references public.tasks(home_id,asset_id,id)
);
create index open_due on public.tasks(home_id,due_on) where state='open';

alter table public.documents add unique(home_id,asset_id,id);
create table public.services (
 id uuid primary key default gen_random_uuid(),
 home_id uuid not null,
 asset_id uuid not null,
 task_id uuid unique,
 request_id uuid not null,
 request_hash bytea not null,
 kind text not null check(kind in ('maintenance','repair')),
 title text not null check (char_length(btrim(title)) between 1 and 100),
 performed_on date not null check (performed_on between date '0001-01-01' and date '9999-12-31'),
 cost_minor bigint check (cost_minor between 0 and 99999999999999),
 provider varchar(120),
 notes varchar(2000),
 receipt_id uuid,
 created_at timestamptz not null default now(),
 unique(home_id,request_id),
 foreign key(home_id,asset_id) references public.assets(home_id,id) on delete cascade,
 foreign key(home_id,asset_id,task_id) references public.tasks(home_id,asset_id,id),
 foreign key(home_id,asset_id,receipt_id) references public.documents(home_id,asset_id,id) on delete set null (receipt_id)
);
create index service_history on public.services(home_id,asset_id,performed_on desc);
create index service_receipt on public.services(receipt_id) where receipt_id is not null;

alter table public.tasks enable row level security;
alter table public.services enable row level security;
revoke all on public.tasks,public.services from public,anon,authenticated;
grant select on public.tasks,public.services to authenticated;
create policy read_owned_tasks on public.tasks for select to authenticated
 using(home_id in (select id from public.homes where owner_id=(select auth.uid())));
create policy read_owned_services on public.services for select to authenticated
 using(home_id in (select id from public.homes where owner_id=(select auth.uid())));

create function public.schedule_task(target uuid, action text, task uuid, label text, due date)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 h uuid;
 result uuid;
begin
 select a.home_id into h from public.assets a join public.homes o on o.id=a.home_id
 where a.id=target and o.owner_id=auth.uid() and a.status<>'archived' for update of a;
 if not found then raise insufficient_privilege; end if;
 if action='add' then
   insert into public.tasks(home_id,asset_id,title,due_on) values(h,target,btrim(label),due) returning id into result;
 elsif action in ('reschedule','cancel') then
   update public.tasks set due_on=case when action='cancel' then due_on else due end,
     state=case when action='cancel' then 'cancelled' else 'open' end
   where id=task and home_id=h and asset_id=target and state='open' returning id into result;
 end if;
 if result is null then raise check_violation; end if;
 return result;
end;
$$;

-- Serialize on the asset before checking the original request or consuming its task.
create function public.record_service(
 target uuid, request_key uuid, work_kind text, label text, performed date,
 currency_code text, amount bigint default null, vendor text default null,
 memo text default null, receipt uuid default null, task uuid default null,
 next_due date default null, edit_id uuid default null
) returns uuid language plpgsql security definer set search_path='' as $$
declare
 a public.assets%rowtype;
 h public.homes%rowtype;
 original public.services%rowtype;
 signature bytea;
 result uuid;
begin
 select x.* into a from public.assets x join public.homes o on o.id=x.home_id
 where x.id=target and o.owner_id=auth.uid() for update of x;
 if not found then raise insufficient_privilege; end if;
 select * into h from public.homes where id=a.home_id and owner_id=auth.uid() for update;
 if not found then raise insufficient_privilege; end if;
 signature:=sha256(convert_to(jsonb_build_array(target,work_kind,label,performed,currency_code,amount,vendor,memo,receipt,task,next_due)::text,'UTF8'));
 if edit_id is null then
   select * into original from public.services where home_id=h.id and request_id=request_key;
   if found then
     if original.request_hash<>signature then raise check_violation; end if;
     return original.id;
   end if;
 end if;
 if a.status='archived' or currency_code is distinct from h.currency
    or performed>(now() at time zone h.timezone)::date or performed<a.purchased_on
    or next_due<=performed then raise check_violation; end if;
 if receipt is not null and not exists(select from public.documents d where d.home_id=h.id and d.asset_id=target and d.id=receipt and d.state='ready')
 then raise check_violation; end if;
 if edit_id is not null then
   if task is not null or next_due is not null then raise check_violation; end if;
   update public.services set title=btrim(label),performed_on=performed,cost_minor=amount,
     provider=vendor,notes=memo,receipt_id=receipt,kind=work_kind
   where home_id=h.id and asset_id=target and id=edit_id returning id into result;
   if not found then raise insufficient_privilege; end if;
 else
   if task is not null then
     update public.tasks set state='done' where home_id=h.id and asset_id=target and id=task and state='open';
     if not found then raise check_violation; end if;
   end if;
   insert into public.services(home_id,asset_id,task_id,request_id,request_hash,kind,title,performed_on,cost_minor,provider,notes,receipt_id)
   values(h.id,target,task,request_key,signature,work_kind,btrim(label),performed,amount,vendor,memo,receipt)
   returning id into result;
   if next_due is not null then
     insert into public.tasks(home_id,asset_id,title,due_on,predecessor_id)
     values(h.id,target,btrim(label),next_due,task);
   end if;
 end if;
 if amount is not null and not h.currency_locked then
   update public.homes set currency_locked=true where id=h.id;
 end if;
 return result;
end;
$$;

revoke all on function public.schedule_task(uuid,text,uuid,text,date) from public,anon,authenticated;
revoke all on function public.record_service(uuid,uuid,text,text,date,text,bigint,text,text,uuid,uuid,date,uuid) from public,anon,authenticated;
grant execute on function public.schedule_task(uuid,text,uuid,text,date) to authenticated;
grant execute on function public.record_service(uuid,uuid,text,text,date,text,bigint,text,text,uuid,uuid,date,uuid) to authenticated;

create function public.check_service_dates() returns trigger language plpgsql set search_path='' as $$
begin
 if new.purchased_on is not null and exists (
   select from public.services where home_id=new.home_id and asset_id=new.id and performed_on<new.purchased_on
 ) then raise check_violation; end if;
 return new;
end;
$$;
revoke all on function public.check_service_dates() from public,anon,authenticated;
create trigger check_service_dates before update of purchased_on on public.assets
 for each row execute function public.check_service_dates();
