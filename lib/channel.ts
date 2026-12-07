import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database, Tables } from "@/lib/database.types";

type DB = SupabaseClient<Database>;

function deriveHandle(email: string | undefined): string {
  const base = (email?.split("@")[0] ?? "creator")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 20);
  return base || "creator";
}

/**
 * Every creator owns exactly one channel. On first studio visit we bootstrap it
 * from their email, retrying the handle on uniqueness collisions.
 */
export async function getOrCreateChannel(
  supabase: DB,
  user: User,
): Promise<Tables<"channels">> {
  const { data: existing } = await supabase
    .from("channels")
    .select("*")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();
  if (existing) return existing;

  const base = deriveHandle(user.email);
  const name = user.email?.split("@")[0] ?? "My channel";

  for (let attempt = 0; attempt < 6; attempt++) {
    const handle = attempt === 0 ? base : `${base}${Math.floor(Math.random() * 10000)}`;
    const { data, error } = await supabase
      .from("channels")
      .insert({ owner_id: user.id, name, handle })
      .select()
      .single();

    if (!error && data) return data;
    // 23505 = unique violation on handle; try another.
    if (error && error.code !== "23505") throw error;
  }
  throw new Error("Could not allocate a unique channel handle.");
}
