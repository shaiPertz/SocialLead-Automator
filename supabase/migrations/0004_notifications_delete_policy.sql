-- Allow users to delete (dismiss) their own in-app notifications.
-- Migration 0003 created select/insert/update policies but no delete policy, so
-- client-side dismiss was blocked by RLS. The NotificationBell X button now
-- deletes the row, which requires this policy.
create policy "notif_delete_own" on public.notifications
  for delete using (auth.uid() = user_id);
