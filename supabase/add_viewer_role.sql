-- ============================================================
-- Adds a read-only "viewer" role. Run once in Supabase SQL Editor
-- on an already-provisioned project.
--
-- After running this, create the viewer's login in Supabase:
--   Authentication -> Users -> Add user (their own email + password)
-- Then run the snippet at the bottom of this file (edit the two
-- placeholder emails first) to link that login as a read-only
-- viewer of your existing owner account.
-- ============================================================

alter type user_role add value if not exists 'viewer';

alter table profiles add column if not exists viewer_of uuid references profiles (id);

-- Returns true if the current logged-in user is the owner of
-- target_owner_id, OR is a viewer linked to that owner.
create or replace function can_view(target_owner_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select target_owner_id = auth.uid()
    or exists (
      select 1 from profiles
      where id = auth.uid() and viewer_of = target_owner_id
    )
$$;

-- ---------- properties ----------
drop policy if exists "properties_owner" on properties;

create policy "properties_select" on properties
  for select using (can_view(owner_id));
create policy "properties_insert" on properties
  for insert with check (owner_id = auth.uid());
create policy "properties_update" on properties
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "properties_delete" on properties
  for delete using (owner_id = auth.uid());

-- ---------- tenants ----------
drop policy if exists "tenants_via_property" on tenants;

create policy "tenants_select" on tenants
  for select using (
    property_id in (select id from properties where can_view(owner_id))
  );
create policy "tenants_insert" on tenants
  for insert with check (
    property_id in (select id from properties where owner_id = auth.uid())
  );
create policy "tenants_update" on tenants
  for update using (
    property_id in (select id from properties where owner_id = auth.uid())
  ) with check (
    property_id in (select id from properties where owner_id = auth.uid())
  );
create policy "tenants_delete" on tenants
  for delete using (
    property_id in (select id from properties where owner_id = auth.uid())
  );

-- ---------- payments ----------
drop policy if exists "payments_via_tenant" on payments;

create policy "payments_select" on payments
  for select using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where can_view(p.owner_id)
    )
  );
create policy "payments_insert" on payments
  for insert with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "payments_update" on payments
  for update using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  ) with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "payments_delete" on payments
  for delete using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );

-- ---------- electricity_readings ----------
drop policy if exists "electricity_readings_via_tenant" on electricity_readings;

create policy "electricity_readings_select" on electricity_readings
  for select using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where can_view(p.owner_id)
    )
  );
create policy "electricity_readings_insert" on electricity_readings
  for insert with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "electricity_readings_update" on electricity_readings
  for update using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  ) with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "electricity_readings_delete" on electricity_readings
  for delete using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );

-- ---------- meter_images ----------
drop policy if exists "meter_images_via_tenant" on meter_images;

create policy "meter_images_select" on meter_images
  for select using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where can_view(p.owner_id)
    )
  );
create policy "meter_images_insert" on meter_images
  for insert with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "meter_images_delete" on meter_images
  for delete using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );

-- ---------- documents ----------
drop policy if exists "documents_via_tenant" on documents;

create policy "documents_select" on documents
  for select using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where can_view(p.owner_id)
    )
  );
create policy "documents_insert" on documents
  for insert with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "documents_delete" on documents
  for delete using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );

-- ---------- notes ----------
drop policy if exists "notes_via_tenant" on notes;

create policy "notes_select" on notes
  for select using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where can_view(p.owner_id)
    )
  );
create policy "notes_insert" on notes
  for insert with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "notes_update" on notes
  for update using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  ) with check (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "notes_delete" on notes
  for delete using (
    tenant_id in (
      select t.id from tenants t join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );

-- ---------- activity_logs ----------
drop policy if exists "activity_logs_own" on activity_logs;

create policy "activity_logs_select" on activity_logs
  for select using (can_view(actor_id));
create policy "activity_logs_insert" on activity_logs
  for insert with check (actor_id = auth.uid());

-- ---------- receipts ----------
drop policy if exists "receipts_via_payment" on receipts;

create policy "receipts_select" on receipts
  for select using (
    payment_id in (
      select pay.id from payments pay
      join tenants t on t.id = pay.tenant_id
      join properties p on p.id = t.property_id
      where can_view(p.owner_id)
    )
  );
create policy "receipts_insert" on receipts
  for insert with check (
    payment_id in (
      select pay.id from payments pay
      join tenants t on t.id = pay.tenant_id
      join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );
create policy "receipts_delete" on receipts
  for delete using (
    payment_id in (
      select pay.id from payments pay
      join tenants t on t.id = pay.tenant_id
      join properties p on p.id = t.property_id
      where p.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Run this AFTER creating the viewer's login in
-- Authentication -> Users -> Add user. Replace the two emails.
-- ============================================================

-- update profiles
-- set role = 'viewer',
--     viewer_of = (select id from auth.users where email = 'owner@example.com')
-- where id = (select id from auth.users where email = 'viewer@example.com');
