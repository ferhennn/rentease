-- ============================================================
-- One-time cleanup: a bug created a duplicate `properties` row on
-- almost every request (fixed in code now). This merges all
-- duplicates per owner back into the oldest row, repoints any
-- tenants pointing at a duplicate, deletes the duplicates, then
-- adds a unique constraint so it can never happen again.
--
-- Safe to run once. Run in Supabase SQL Editor.
-- ============================================================

with ranked as (
  select id, owner_id,
         row_number() over (partition by owner_id order by created_at asc) as rn
  from properties
),
canonical as (
  select owner_id, id as canonical_id from ranked where rn = 1
),
dupes as (
  select id, owner_id from ranked where rn > 1
)
update tenants t
set property_id = c.canonical_id
from dupes d
join canonical c on c.owner_id = d.owner_id
where t.property_id = d.id;

with ranked as (
  select id, owner_id,
         row_number() over (partition by owner_id order by created_at asc) as rn
  from properties
)
delete from properties p
using ranked r
where p.id = r.id and r.rn > 1;

alter table properties add constraint properties_owner_id_key unique (owner_id);

-- Verify: should show exactly 1 row per owner now.
select owner_id, count(*) from properties group by owner_id;
