-- ============================================================
-- Optional sample data for local testing.
-- Run AFTER schema.sql, AFTER creating your owner login in
-- Supabase Auth (Authentication → Users → Add user). The
-- trigger in schema.sql auto-creates a matching profiles row.
-- ============================================================

do $$
declare
  v_owner_id uuid;
  v_property_id uuid;
  v_rahul_id uuid;
  v_aman_id uuid;
begin
  select id into v_owner_id from profiles order by created_at limit 1;

  if v_owner_id is null then
    raise notice 'No profile found yet — sign in once first, then re-run seed.sql.';
    return;
  end if;

  insert into properties (owner_id, name, default_rent_due_day, default_electricity_price, currency)
  values (v_owner_id, 'Sunrise Residency', 5, 8.00, 'INR')
  returning id into v_property_id;

  insert into tenants (
    property_id, full_name, phone, whatsapp_number, room_number,
    monthly_rent, security_deposit, agreement_start, agreement_end,
    rent_due_day, emergency_contact, status
  ) values (
    v_property_id, 'Rahul Sharma', '9876543210', '9876543210', '101',
    5000, 10000, current_date - interval '6 months', current_date + interval '6 months',
    5, '9876500000', 'active'
  ) returning id into v_rahul_id;

  insert into tenants (
    property_id, full_name, phone, whatsapp_number, room_number,
    monthly_rent, security_deposit, agreement_start, agreement_end,
    rent_due_day, emergency_contact, status
  ) values (
    v_property_id, 'Aman Verma', '9123456780', '9123456780', '102',
    5500, 11000, current_date - interval '3 months', current_date + interval '9 months',
    5, '9123400000', 'active'
  ) returning id into v_aman_id;

  insert into electricity_readings (tenant_id, month, year, previous_reading, current_reading, price_per_unit, reading_date)
  values
    (v_rahul_id, extract(month from current_date)::int, extract(year from current_date)::int, 1200, 1277, 8.00, current_date),
    (v_aman_id, extract(month from current_date)::int, extract(year from current_date)::int, 900, 960, 8.00, current_date);

  insert into payments (tenant_id, month, year, rent_amount, electricity_bill, amount_paid, payment_method, status, payment_date)
  values
    (v_rahul_id, extract(month from current_date)::int, extract(year from current_date)::int, 5000, 616, 5000, 'upi', 'paid', current_date),
    (v_aman_id, extract(month from current_date)::int, extract(year from current_date)::int, 5500, 480, 3000, 'cash', 'partial', current_date);

  insert into activity_logs (actor_id, action, entity_type, entity_id, description)
  values
    (v_owner_id, 'payment_added', 'payment', v_rahul_id, 'Payment received from Rahul Sharma'),
    (v_owner_id, 'reading_added', 'electricity_reading', v_aman_id, 'Electricity reading added for Aman Verma');

  raise notice 'Seed data created for property %', v_property_id;
end $$;
