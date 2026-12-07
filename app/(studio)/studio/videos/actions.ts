"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { deleteImageKitFile } from "@/lib/imagekit-server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return supabase;
}

export async function updateVideoDetails(
  id: string,
  input: { title: string; description: string },
) {
  const supabase = await requireUser();
  const { error } = await supabase
    .from("videos")
    .update({
      title: input.title.trim() || "Untitled",
      description: input.description.trim() || null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/studio/videos/${id}`);
  revalidatePath("/studio/videos");
}

export async function setThumbnailOffset(id: string, offset: number) {
  const supabase = await requireUser();
  const { error } = await supabase
    .from("videos")
    .update({ thumbnail_offset: Math.max(0, offset) })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/studio/videos/${id}`);
  revalidatePath("/studio/videos");
}

export async function setPublished(id: string, publish: boolean) {
  const supabase = await requireUser();
  const { error } = await supabase
    .from("videos")
    .update({
      status: publish ? "published" : "draft",
      published_at: publish ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/studio/videos/${id}`);
  revalidatePath("/studio/videos");
  revalidatePath("/");
}

export async function deleteVideo(id: string) {
  const supabase = await requireUser();

  // Grab the ImageKit file id so we can remove the media too (own rows only via RLS).
  const { data: video } = await supabase
    .from("videos")
    .select("ik_file_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("videos").delete().eq("id", id);
  if (error) throw new Error(error.message);

  if (video?.ik_file_id) {
    try {
      await deleteImageKitFile(video.ik_file_id);
    } catch {
      // Row is gone; a leftover ImageKit file is non-fatal.
    }
  }

  revalidatePath("/studio/videos");
  revalidatePath("/studio");
  revalidatePath("/");
}
