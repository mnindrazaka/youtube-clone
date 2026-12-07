"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";

async function requireChannel() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const channel = await getOrCreateChannel(supabase, user);
  return { supabase, channel };
}

export async function createPlaylist(title: string): Promise<string> {
  const { supabase, channel } = await requireChannel();
  const { data, error } = await supabase
    .from("playlists")
    .insert({ channel_id: channel.id, title: title.trim() || "Untitled playlist" })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  revalidatePath("/studio/playlists");
  return data.id;
}

export async function updatePlaylistDetails(
  id: string,
  input: { title: string; description: string },
) {
  const { supabase } = await requireChannel();
  const { error } = await supabase
    .from("playlists")
    .update({
      title: input.title.trim() || "Untitled playlist",
      description: input.description.trim() || null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/studio/playlists/${id}`);
  revalidatePath("/studio/playlists");
}

export async function deletePlaylist(id: string) {
  const { supabase } = await requireChannel();
  const { error } = await supabase.from("playlists").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/studio/playlists");
}

export async function addVideoToPlaylist(playlistId: string, videoId: string) {
  const { supabase } = await requireChannel();
  // Next position = current max + 1.
  const { data: last } = await supabase
    .from("playlist_items")
    .select("position")
    .eq("playlist_id", playlistId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextPosition = last ? last.position + 1 : 0;

  const { error } = await supabase
    .from("playlist_items")
    .insert({ playlist_id: playlistId, video_id: videoId, position: nextPosition });
  if (error) throw new Error(error.message);
  revalidatePath(`/studio/playlists/${playlistId}`);
}

export async function removePlaylistItem(itemId: string, playlistId: string) {
  const { supabase } = await requireChannel();
  const { error } = await supabase
    .from("playlist_items")
    .delete()
    .eq("id", itemId);
  if (error) throw new Error(error.message);
  revalidatePath(`/studio/playlists/${playlistId}`);
}

export async function reorderPlaylist(playlistId: string, orderedItemIds: string[]) {
  const { supabase } = await requireChannel();
  const { error } = await supabase.rpc("reorder_playlist", {
    p_playlist: playlistId,
    p_items: orderedItemIds,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/studio/playlists/${playlistId}`);
}
