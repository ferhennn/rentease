"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MOCK_MODE } from "@/lib/mock/mode"

export async function signOut() {
  if (!MOCK_MODE) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  redirect("/login")
}
