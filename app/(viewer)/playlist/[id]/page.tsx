import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { posterSrc } from "@/lib/imagekit-server";
import VideoCard, { type VideoCardData } from "@/components/VideoCard";

type PlVideo = {
  id: string;
  title: string;
  duration_seconds: number | null;
  thumbnail_offset: number | null;
  members_only: boolean;
  ik_file_path: string | null;
  ik_is_private: boolean;
  published_at: string | null;
  channels: { name: string; handle: string } | null;
};

export default async function PlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: playlist } = await supabase
    .from("playlists")
    .select("id, title, description, channels(name, handle)")
    .eq("id", id)
    .maybeSingle();
  if (!playlist) notFound();

  const { data: rows } = await supabase
    .from("playlist_items")
    .select(
      "position, videos(id, title, duration_seconds, thumbnail_offset, members_only, ik_file_path, ik_is_private, published_at, channels(name, handle))",
    )
    .eq("playlist_id", id)
    .order("position", { ascending: true });

  const cards: VideoCardData[] = (rows ?? [])
    .map((r) => r.videos as PlVideo | null)
    .filter((v): v is PlVideo => v != null && v.ik_file_path != null)
    .map((v) => ({
      id: v.id,
      title: v.title,
      poster: posterSrc(v, { width: 640, height: 360 }),
      duration: v.duration_seconds,
      channelName: v.channels?.name ?? "",
      channelHandle: v.channels?.handle ?? "",
      avatarUrl: null,
      membersOnly: v.members_only,
      publishedAt: v.published_at,
      listId: playlist.id,
    }));

  return (
    <div>
      <div className="mb-8">
        <p className="text-muted text-xs font-medium">Playlist</p>
        <h1 className="text-fg mt-1 text-2xl font-semibold tracking-tight">
          {playlist.title}
        </h1>
        <p className="text-muted mt-1 text-sm">
          {playlist.channels?.name} · {cards.length} video
          {cards.length === 1 ? "" : "s"}
        </p>
        {playlist.description && (
          <p className="text-fg/80 mt-3 max-w-2xl text-sm leading-relaxed">
            {playlist.description}
          </p>
        )}
      </div>

      {cards.length === 0 ? (
        <p className="text-muted text-sm">This playlist has no visible videos.</p>
      ) : (
        <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((c) => (
            <VideoCard key={c.id} v={c} />
          ))}
        </div>
      )}
    </div>
  );
}
