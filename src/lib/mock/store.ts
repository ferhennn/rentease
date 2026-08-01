import "server-only"
import type {
  Database,
  PaymentMethod,
  PaymentStatus,
  TenantStatus,
} from "@/lib/supabase/database.types"
import { computeRemaining, computeTotal } from "@/lib/calculations/payment"
import {
  computeElectricityBill,
  computeUnitsConsumed,
} from "@/lib/calculations/electricity"

type Property = Database["public"]["Tables"]["properties"]["Row"]
type Tenant = Database["public"]["Tables"]["tenants"]["Row"]
type Payment = Database["public"]["Tables"]["payments"]["Row"]
type Reading = Database["public"]["Tables"]["electricity_readings"]["Row"]
type ActivityLogRow = Database["public"]["Tables"]["activity_logs"]["Row"]
type MeterImage = Database["public"]["Tables"]["meter_images"]["Row"]

export const MOCK_USER_ID = "mock-user"

function id() {
  return crypto.randomUUID()
}

function daysAgo(days: number) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

const now = new Date()
const month = now.getMonth() + 1
const year = now.getFullYear()

export const property: Property = {
  id: "mock-property",
  owner_id: MOCK_USER_ID,
  name: "Sunrise Residency (Preview)",
  address: null,
  default_rent_due_day: 5,
  default_electricity_price: 8,
  currency: "INR",
  created_at: daysAgo(200),
  updated_at: daysAgo(1),
}

export const tenants: Tenant[] = [
  {
    id: "mock-tenant-rahul",
    property_id: property.id,
    full_name: "Rahul Sharma",
    phone: "9876543210",
    whatsapp_number: "9876543210",
    room_number: "101",
    monthly_rent: 5000,
    security_deposit: 10000,
    agreement_start: daysAgo(180),
    agreement_end: null,
    rent_due_day: 5,
    emergency_contact: "9876500000",
    notes: "Prefers UPI. Has spare key with watchman.",
    photo_url: null,
    status: "active",
    created_at: daysAgo(180),
    updated_at: daysAgo(5),
  },
  {
    id: "mock-tenant-aman",
    property_id: property.id,
    full_name: "Aman Verma",
    phone: "9123456780",
    whatsapp_number: "9123456780",
    room_number: "102",
    monthly_rent: 5500,
    security_deposit: 11000,
    agreement_start: daysAgo(90),
    agreement_end: null,
    rent_due_day: 5,
    emergency_contact: "9123400000",
    notes: null,
    photo_url: null,
    status: "active",
    created_at: daysAgo(90),
    updated_at: daysAgo(2),
  },
]

const rahulUnits = computeUnitsConsumed(1200, 1277)
const amanUnits = computeUnitsConsumed(900, 960)

export const readings: Reading[] = [
  {
    id: id(),
    tenant_id: "mock-tenant-rahul",
    month,
    year,
    previous_reading: 1200,
    current_reading: 1277,
    units_consumed: rahulUnits,
    price_per_unit: 8,
    electricity_bill: computeElectricityBill(rahulUnits, 8),
    reading_date: daysAgo(3),
    notes: null,
    created_at: daysAgo(3),
    updated_at: daysAgo(3),
  },
  {
    id: id(),
    tenant_id: "mock-tenant-aman",
    month,
    year,
    previous_reading: 900,
    current_reading: 960,
    units_consumed: amanUnits,
    price_per_unit: 8,
    electricity_bill: computeElectricityBill(amanUnits, 8),
    reading_date: daysAgo(2),
    notes: null,
    created_at: daysAgo(2),
    updated_at: daysAgo(2),
  },
]

function buildPayment(params: {
  id: string
  tenant_id: string
  rent_amount: number
  electricity_bill: number
  amount_paid: number
  payment_method: PaymentMethod
  status: PaymentStatus
  created_at: string
}): Payment {
  const total = computeTotal({
    rentAmount: params.rent_amount,
    electricityBill: params.electricity_bill,
    lateFee: 0,
    discount: 0,
  })
  return {
    id: params.id,
    tenant_id: params.tenant_id,
    month,
    year,
    rent_amount: params.rent_amount,
    electricity_bill: params.electricity_bill,
    late_fee: 0,
    discount: 0,
    total,
    amount_paid: params.amount_paid,
    remaining_amount: computeRemaining(total, params.amount_paid),
    payment_date: params.created_at.slice(0, 10),
    payment_method: params.payment_method,
    transaction_id: null,
    status: params.status,
    notes: null,
    created_at: params.created_at,
    updated_at: params.created_at,
  }
}

export const payments: Payment[] = [
  buildPayment({
    id: id(),
    tenant_id: "mock-tenant-rahul",
    rent_amount: 5000,
    electricity_bill: readings[0].electricity_bill,
    amount_paid: 5000 + readings[0].electricity_bill,
    payment_method: "upi",
    status: "paid",
    created_at: daysAgo(1),
  }),
  buildPayment({
    id: id(),
    tenant_id: "mock-tenant-aman",
    rent_amount: 5500,
    electricity_bill: readings[1].electricity_bill,
    amount_paid: 3000,
    payment_method: "cash",
    status: "partial",
    created_at: daysAgo(2),
  }),
]

export const activityLogs: ActivityLogRow[] = [
  {
    id: id(),
    actor_id: MOCK_USER_ID,
    action: "payment_recorded",
    entity_type: "payment",
    entity_id: "mock-tenant-rahul",
    description: "Payment paid for Rahul Sharma — this month",
    created_at: daysAgo(1),
  },
  {
    id: id(),
    actor_id: MOCK_USER_ID,
    action: "reading_added",
    entity_type: "electricity_reading",
    entity_id: "mock-tenant-aman",
    description: "Electricity reading added for Aman Verma — this month",
    created_at: daysAgo(2),
  },
  {
    id: id(),
    actor_id: MOCK_USER_ID,
    action: "tenant_added",
    entity_type: "tenant",
    entity_id: "mock-tenant-aman",
    description: "Added tenant Aman Verma (Room 102)",
    created_at: daysAgo(90),
  },
]

export const meterImages: MeterImage[] = []

export function nextId() {
  return id()
}

export function nowIso() {
  return new Date().toISOString()
}

export function recomputePayment(p: Payment): Payment {
  const total = computeTotal({
    rentAmount: p.rent_amount,
    electricityBill: p.electricity_bill,
    lateFee: p.late_fee,
    discount: p.discount,
  })
  return { ...p, total, remaining_amount: computeRemaining(total, p.amount_paid) }
}

export type MockTenantStatus = TenantStatus
