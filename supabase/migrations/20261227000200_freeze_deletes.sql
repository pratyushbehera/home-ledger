-- Remaining owner DELETE grants must also honor an interrupted purge.
create policy freeze_room_delete on public.rooms as restrictive for delete to authenticated
 using (exists(select from public.homes h where h.id=rooms.home_id and not h.purging));
create policy freeze_warranty_delete on public.warranties as restrictive for delete to authenticated
 using (exists(select from public.assets a where a.id=warranties.asset_id and a.home_id=warranties.home_id and not a.purging));
