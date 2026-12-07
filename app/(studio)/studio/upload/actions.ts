"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";

export type CreateVideoInput = {
  title: string;
  membersOnly: boolean;
  ikFileId: string;
  ikFilePath: string;
  durationSeconds: number | null;
};

/**
 * Persists a freshly uploaded ImageKit file as a draft video on the creator's
 * channel. `ik_is_private` mirrors `members_only` because ImageKit privacy is
 * fixed at upload time.
 */
export async function createVideoRecord(input: CreateVideoInput): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const channel = await getOrCreateChannel(supabase, user);

  const { data, error } = await supabase
    .from("videos")
    .insert({
      channel_id: channel.id,
      title: input.title.trim() || "Untitled",
      ik_file_id: input.ikFileId,
      ik_file_path: input.ikFilePath,
      duration_seconds: input.durationSeconds,
      members_only: input.membersOnly,
      ik_is_private: input.membersOnly,
      status: "draft",
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/studio");
  revalidatePath("/studio/videos");
  return data.id;
}
