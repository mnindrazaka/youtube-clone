import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";
import { posterSrc } from "@/lib/imagekit-server";
import PlaylistDetailsForm from "@/components/studio/PlaylistDetailsForm";
import PlaylistEditor, {
  type EditorItem,
} from "@/components/studio/PlaylistEditor";
import AddVideoPicker, {
  type PickerVideo,
} from "@/components/studio/AddVideoPicker";

export default async function EditPlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const channel = await getOrCreateChannel(supabase, user!);

  const { data: playlist } = await supabase
    .from("playlists")
    .select("*")
    .eq("id", id)
    .eq("channel_id", channel.id)
    .maybeSingle();
  if (!playlist) notFound();

  const { data: rawItems } = await supabase
    .from("playlist_items")
    .select("id, position, videos(*)")
    .eq("playlist_id", id)
    .order("position", { ascending: true });

  const { data: allVideos } = await supabase
    .from("videos")
    .select("*")
    .eq("channel_id", channel.id)
    .order("created_at", { ascending: false });

  const items: EditorItem[] = (rawItems ?? [])
    .filter((r) => r.videos)
    .map((r) => ({
      id: r.id,
      title: r.videos!.title,
      poster: posterSrc(r.videos!, { width: 240, height: 135 }),
      duration: r.videos!.duration_seconds,
    }));

  const usedVideoIds = new Set((rawItems ?? []).map((r) => r.videos?.id));
  const available: PickerVideo[] = (allVideos ?? [])
    .filter((v) => v.ik_file_path && !usedVideoIds.has(v.id))
    .map((v) => ({
      id: v.id,
      title: v.title,
      poster: posterSrc(v, { width: 160, height: 90 }),
    }));

  return (
    <div>
      <Link
        href="/studio/playlists"
        className="text-muted hover:text-fg text-sm transition-colors"
      >
        ← Playlists
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-8">
          <PlaylistDetailsForm
            playlistId={playlist.id}
            initialTitle={playlist.title}
            initialDescription={playlist.description ?? ""}
          />
          <div>
            <h2 className="text-fg mb-3 text-sm font-medium">
              Videos in playlist
            </h2>
            <PlaylistEditor
              key={items.map((i) => i.id).join("-")}
              playlistId={playlist.id}
              items={items}
            />
          </div>
        </div>

        <div>
          <h2 className="text-fg mb-3 text-sm font-medium">Add from your videos</h2>
          <AddVideoPicker playlistId={playlist.id} videos={available} />
        </div>
      </div>
    </div>
  );
}
