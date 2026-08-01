import "server-only"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MOCK_MODE } from "@/lib/mock/mode"
import { MOCK_USER_ID, property as mockProperty } from "@/lib/mock/store"
import type { UserRole } from "@/lib/supabase/database.types"

export async function requireUser() {
  const supabase = await createClient()

  if (MOCK_MODE) {
    return {
      supabase,
      user: { id: MOCK_USER_ID },
      role: "owner" as UserRole,
      viewerOfOwnerId: null as string | null,
    }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, viewer_of")
    .eq("id", user.id)
    .maybeSingle()

  return {
    supabase,
    user: { id: user.id },
    role: profile?.role ?? "owner",
    viewerOfOwnerId: profile?.viewer_of ?? null,
  }
}

/** Every owner has exactly one property in Phase 1. Create it on first use. A viewer reads the owner's property they're linked to and can never create one. */
export async function getOrCreateProperty() {
  const { supabase, user, role, viewerOfOwnerId } = await requireUser()

  if (MOCK_MODE) {
    return { supabase, user, property: mockProperty, role, isReadOnly: false }
  }

  const isReadOnly = role === "viewer"
  const ownerIdForProperty = role === "viewer" ? viewerOfOwnerId : user.id

  if (!ownerIdForProperty) {
    throw new Error(
      "This account isn't linked to a property yet. Ask the owner to link it."
    )
  }

  const { data: existing, error: selectError } = await supabase
    .from("properties")
    .select("*")
    .eq("owner_id", ownerIdForProperty)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle()

  if (selectError) throw selectError
  if (existing) return { supabase, user, property: existing, role, isReadOnly }

  if (isReadOnly) {
    throw new Error("No property found for the account you're viewing.")
  }

  const { data: created, error } = await supabase
    .from("properties")
    .insert({ owner_id: user.id })
    .select("*")
    .single()

  if (error) throw error

  return { supabase, user, property: created, role, isReadOnly }
}

export const READ_ONLY_ERROR = "View-only account — changes aren't allowed."
