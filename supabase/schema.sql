-- ============================================================
-- RentEase — Property Management System
-- Full relational schema (run once in Supabase SQL editor)
-- Phase 1 uses: profiles, properties, tenants, payments,
--   electricity_readings, activity_logs.
-- Phase 2 adds UI for: meter_images, documents, notes, receipts
--   (tables exist now so no migration is needed later).
-- ============================================================

-- ---------- extensions ----------
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------- enums ----------
create type user_role as enum ('owner', 'manager', 'viewer');
create type tenant_status as enum ('active', 'inactive', 'archived');
create type payment_method as enum ('cash', 'upi', 'bank_transfer');
create type payment_status as enum ('paid', 'partial', 'pending', 'cancelled');
create type document_type as enum ('agreement', 'id_proof', 'other');
create type meter_image_type as enum ('before', 'after');

-- ---------- helper: updated_at trigger ----------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- profiles — extends auth.users
-- ============================================================
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role user_role not null default 'owner',
  -- for role = 'viewer': which owner's data this account may read (read-only)
  viewer_of uuid references profiles (id),
  created_at timestamptz not null default now()
);

-- auto-create a profile row whenever a new auth user signs up
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), 'owner');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- properties
-- ============================================================
create table properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  name text not null default 'My Property',
  address text,
  default_rent_due_day int not null default 5 check (default_rent_due_day between 1 and 28),
  default_electricity_price numeric(10, 2) not null default 8,
  currency text not null default 'INR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id)
);

create trigger properties_set_updated_at
  before update on properties
  for each row execute function set_updated_at();

-- ============================================================
-- tenants
-- ============================================================
create table tenants (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties (id) on delete cascade,
  full_name text not null,
  phone text not null,
  whatsapp_number text not null,
  room_number text not null,
  monthly_rent numeric(10, 2) not null default 0,
  security_deposit numeric(10, 2) not null default 0,
  agreement_start date,
  agreement_end date,
  rent_due_day int not null default 5 check (rent_due_day between 1 and 28),
  emergency_contact text,
  notes text,
  photo_url text,
  status tenant_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tenants_property_id_idx on tenants (property_id);
create index tenants_status_idx on tenants (status);

create trigger tenants_set_updated_at
  before update on tenants
  for each row execute function set_updated_at();

-- ============================================================
-- electricity_readings
-- ============================================================
create table electricity_readings (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  month int not null check (month between 1 and 12),
  year int not null check (year between 2000 and 2100),
  previous_reading numeric(10, 2) not null,
  current_reading numeric(10, 2) not null,
  units_consumed numeric(10, 2) generated always as (current_reading - previous_reading) stored,
  price_per_unit numeric(10, 2) not null,
  electricity_bill numeric(10, 2) generated always as (
    round((current_reading - previous_reading) * price_per_unit, 2)
  ) stored,
  reading_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, month, year),
  check (current_reading >= previous_reading)
);

create index electricity_readings_tenant_id_idx on electricity_readings (tenant_id);

create trigger electricity_readings_set_updated_at
  before update on electricity_readings
  for each row execute function set_updated_at();

-- ============================================================
-- payments
-- ============================================================
create table payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  month int not null check (month between 1 and 12),
  year int not null check (year between 2000 and 2100),
  rent_amount numeric(10, 2) not null default 0,
  electricity_bill numeric(10, 2) not null default 0,
  late_fee numeric(10, 2) not null default 0,
  discount numeric(10, 2) not null default 0,
  total numeric(10, 2) generated always as (
    rent_amount + electricity_bill + late_fee - discount
  ) stored,
  amount_paid numeric(10, 2) not null default 0,
  remaining_amount numeric(10, 2) generated always as (
    rent_amount + electricity_bill + late_fee - discount - amount_paid
  ) stored,
  payment_date date,
  payment_method payment_method,
  transaction_id text,
  status payment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, month, year)
);

create index payments_tenant_id_idx on payments (tenant_id);
create index payments_status_idx on payments (status);
create index payments_year_month_idx on payments (year, month);

create trigger payments_set_updated_at
  before update on payments
  for each row execute function set_updated_at();

-- ============================================================
-- meter_images (Phase 2 UI, table created now)
-- ============================================================
create table meter_images (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  reading_id uuid references electricity_readings (id) on delete cascade,
  image_type meter_image_type not null,
  storage_path text not null,
  captured_at date,
  uploaded_at timestamptz not null default now()
);

create index meter_images_reading_id_idx on meter_images (reading_id);

-- ============================================================
-- documents (Phase 2 UI, table created now)
-- ============================================================
create table documents (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  doc_type document_type not null default 'other',
  file_name text not null,
  storage_path text not null,
  uploaded_at timestamptz not null default now()
);

create index documents_tenant_id_idx on documents (tenant_id);

-- ============================================================
-- notes (Phase 2 UI, table created now)
-- ============================================================
create table notes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  content text not null,
  created_by uuid references profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notes_tenant_id_idx on notes (tenant_id);

create trigger notes_set_updated_at
  before update on notes
  for each row execute function set_updated_at();

-- ============================================================
-- activity_logs (written from Phase 1 actions)
-- ============================================================
create table activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles (id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  description text not null,
  created_at timestamptz not null default now()
);

create index activity_logs_created_at_idx on activity_logs (created_at desc);

-- ============================================================
-- receipts (Phase 2 UI, table created now)
-- ============================================================
create table receipts (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references payments (id) on delete cascade,
  pdf_storage_path text,
  generated_at timestamptz not null default now()
);

create index receipts_payment_id_idx on receipts (payment_id);

-- ============================================================
-- Row Level Security
-- Single-owner model: every row is reachable only through the
-- owning profile's properties. Manager role policies are a
-- Phase 3 addition (shared property access).
-- ============================================================

alter table profiles enable row level security;
alter table properties enable row level security;
alter table tenants enable row level security;
alter table payments enable row level security;
alter table electricity_readings enable row level security;
alter table meter_images enable row level security;
alter table documents enable row level security;
alter table notes enable row level security;
alter table activity_logs enable row level security;
alter table receipts enable row level security;

create policy "profiles_self" on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

-- Returns true if the current logged-in user is the owner of
-- target_owner_id, OR is a viewer (read-only) linked to that owner.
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

create policy "properties_select" on properties
  for select using (can_view(owner_id));
create policy "properties_insert" on properties
  for insert with check (owner_id = auth.uid());
create policy "properties_update" on properties
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "properties_delete" on properties
  for delete using (owner_id = auth.uid());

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

create policy "activity_logs_select" on activity_logs
  for select using (can_view(actor_id));
create policy "activity_logs_insert" on activity_logs
  for insert with check (actor_id = auth.uid());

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
-- Storage buckets (meter images + documents + tenant photos)
-- Safe to re-run: skips if bucket already exists.
-- ============================================================
insert into storage.buckets (id, name, public)
values ('meter-images', 'meter-images', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('tenant-photos', 'tenant-photos', false)
on conflict (id) do nothing;

create policy "authenticated_read_meter_images" on storage.objects
  for select using (bucket_id = 'meter-images' and auth.role() = 'authenticated');
create policy "authenticated_write_meter_images" on storage.objects
  for insert with check (bucket_id = 'meter-images' and auth.role() = 'authenticated');
create policy "authenticated_delete_meter_images" on storage.objects
  for delete using (bucket_id = 'meter-images' and auth.role() = 'authenticated');

create policy "authenticated_read_documents" on storage.objects
  for select using (bucket_id = 'documents' and auth.role() = 'authenticated');
create policy "authenticated_write_documents" on storage.objects
  for insert with check (bucket_id = 'documents' and auth.role() = 'authenticated');
create policy "authenticated_delete_documents" on storage.objects
  for delete using (bucket_id = 'documents' and auth.role() = 'authenticated');

create policy "authenticated_read_tenant_photos" on storage.objects
  for select using (bucket_id = 'tenant-photos' and auth.role() = 'authenticated');
create policy "authenticated_write_tenant_photos" on storage.objects
  for insert with check (bucket_id = 'tenant-photos' and auth.role() = 'authenticated');
create policy "authenticated_delete_tenant_photos" on storage.objects
  for delete using (bucket_id = 'tenant-photos' and auth.role() = 'authenticated');
