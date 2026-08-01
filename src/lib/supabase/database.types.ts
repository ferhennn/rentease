// Hand-written to match supabase/schema.sql. Regenerate with
// `supabase gen types typescript` once the project is live if the
// schema drifts.

export type UserRole = "owner" | "manager" | "viewer"
export type TenantStatus = "active" | "inactive" | "archived"
export type PaymentMethod = "cash" | "upi" | "bank_transfer"
export type PaymentStatus = "paid" | "partial" | "pending" | "cancelled"
export type DocumentType = "agreement" | "id_proof" | "other"
export type MeterImageType = "before" | "after"

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          role: UserRole
          viewer_of: string | null
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string
          role?: UserRole
          viewer_of?: string | null
        }
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>
        Relationships: []
      }
      properties: {
        Row: {
          id: string
          owner_id: string
          name: string
          address: string | null
          default_rent_due_day: number
          default_electricity_price: number
          currency: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name?: string
          address?: string | null
          default_rent_due_day?: number
          default_electricity_price?: number
          currency?: string
        }
        Update: Partial<Database["public"]["Tables"]["properties"]["Insert"]>
        Relationships: []
      }
      tenants: {
        Row: {
          id: string
          property_id: string
          full_name: string
          phone: string
          whatsapp_number: string
          room_number: string
          monthly_rent: number
          security_deposit: number
          agreement_start: string | null
          agreement_end: string | null
          rent_due_day: number
          emergency_contact: string | null
          notes: string | null
          photo_url: string | null
          status: TenantStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          property_id: string
          full_name: string
          phone: string
          whatsapp_number: string
          room_number: string
          monthly_rent?: number
          security_deposit?: number
          agreement_start?: string | null
          agreement_end?: string | null
          rent_due_day?: number
          emergency_contact?: string | null
          notes?: string | null
          photo_url?: string | null
          status?: TenantStatus
        }
        Update: Partial<Database["public"]["Tables"]["tenants"]["Insert"]>
        Relationships: [
          {
            foreignKeyName: "tenants_property_id_fkey"
            columns: ["property_id"]
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_readings: {
        Row: {
          id: string
          tenant_id: string
          month: number
          year: number
          previous_reading: number
          current_reading: number
          units_consumed: number
          price_per_unit: number
          electricity_bill: number
          reading_date: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          month: number
          year: number
          previous_reading: number
          current_reading: number
          price_per_unit: number
          reading_date?: string
          notes?: string | null
        }
        Update: Partial<
          Database["public"]["Tables"]["electricity_readings"]["Insert"]
        >
        Relationships: [
          {
            foreignKeyName: "electricity_readings_tenant_id_fkey"
            columns: ["tenant_id"]
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          id: string
          tenant_id: string
          month: number
          year: number
          rent_amount: number
          electricity_bill: number
          late_fee: number
          discount: number
          total: number
          amount_paid: number
          remaining_amount: number
          payment_date: string | null
          payment_method: PaymentMethod | null
          transaction_id: string | null
          status: PaymentStatus
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          month: number
          year: number
          rent_amount?: number
          electricity_bill?: number
          late_fee?: number
          discount?: number
          amount_paid?: number
          payment_date?: string | null
          payment_method?: PaymentMethod | null
          transaction_id?: string | null
          status?: PaymentStatus
          notes?: string | null
        }
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>
        Relationships: [
          {
            foreignKeyName: "payments_tenant_id_fkey"
            columns: ["tenant_id"]
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_images: {
        Row: {
          id: string
          tenant_id: string
          reading_id: string | null
          image_type: MeterImageType
          storage_path: string
          captured_at: string | null
          uploaded_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          reading_id?: string | null
          image_type: MeterImageType
          storage_path: string
          captured_at?: string | null
        }
        Update: Partial<Database["public"]["Tables"]["meter_images"]["Insert"]>
        Relationships: []
      }
      documents: {
        Row: {
          id: string
          tenant_id: string
          doc_type: DocumentType
          file_name: string
          storage_path: string
          uploaded_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          doc_type?: DocumentType
          file_name: string
          storage_path: string
        }
        Update: Partial<Database["public"]["Tables"]["documents"]["Insert"]>
        Relationships: []
      }
      notes: {
        Row: {
          id: string
          tenant_id: string
          content: string
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          content: string
          created_by?: string | null
        }
        Update: Partial<Database["public"]["Tables"]["notes"]["Insert"]>
        Relationships: []
      }
      activity_logs: {
        Row: {
          id: string
          actor_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          description: string
          created_at: string
        }
        Insert: {
          id?: string
          actor_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          description: string
        }
        Update: Partial<Database["public"]["Tables"]["activity_logs"]["Insert"]>
        Relationships: []
      }
      receipts: {
        Row: {
          id: string
          payment_id: string
          pdf_storage_path: string | null
          generated_at: string
        }
        Insert: {
          id?: string
          payment_id: string
          pdf_storage_path?: string | null
        }
        Update: Partial<Database["public"]["Tables"]["receipts"]["Insert"]>
        Relationships: [
          {
            foreignKeyName: "receipts_payment_id_fkey"
            columns: ["payment_id"]
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
