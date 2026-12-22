-- Allow administrators to update or delete only notifications they created.
-- Each notice is stored once per recipient, so client updates apply to the grouped recipient rows.
drop policy if exists notifications_admin_update on public.notifications;
create policy notifications_admin_update on public.notifications
  for update to authenticated
  using (public.is_eduspace_admin() and created_by = auth.uid())
  with check (public.is_eduspace_admin() and created_by = auth.uid());

drop policy if exists notifications_admin_delete on public.notifications;
create policy notifications_admin_delete on public.notifications
  for delete to authenticated
  using (public.is_eduspace_admin() and created_by = auth.uid());

grant delete on public.notifications to authenticated;
