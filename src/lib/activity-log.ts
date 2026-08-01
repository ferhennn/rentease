import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/supabase/database.types"
import { MOCK_MODE } from "@/lib/mock/mode"
import { activityLogs as mockActivityLogs, nextId, nowIso } from "@/lib/mock/store"

export async function logActivity(
  supabase: SupabaseClient<Database>,
  params: {
    actorId: string
    action: string
    entityType: string
    entityId?: string
    description: string
  }
) {
  if (MOCK_MODE) {
    mockActivityLogs.unshift({
      id: nextId(),
      actor_id: params.actorId,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      description: params.description,
      created_at: nowIso(),
    })
    return
  }

  await supabase.from("activity_logs").insert({
    actor_id: params.actorId,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId,
    description: params.description,
  })
}

export type ActivityLog = Database["public"]["Tables"]["activity_logs"]["Row"]

export async function listRecentActivity(
  supabase: SupabaseClient<Database>,
  limit = 8
): Promise<ActivityLog[]> {
  if (MOCK_MODE) {
    return [...mockActivityLogs]
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      .slice(0, limit)
  }

  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) throw error
  return data ?? []
}
