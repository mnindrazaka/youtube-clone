import { createClient } from "@/lib/supabase/server";
import { posterSrc } from "@/lib/imagekit-server";
import { urlEndpoint } from "@/lib/imagekit";
import VideoCard, { type VideoCardData } from "@/components/VideoCard";

export default async function HomeFeed() {
  const supabase = await createClient();

  // RLS does the gating: anonymous visitors only get published, public videos;
  // signed-in viewers also get members-only ones.
  const { data: videos } = await supabase
    .from("videos")
    .select(
      "id, title, duration_seconds, thumbnail_offset, members_only, ik_file_path, ik_is_private, published_at, channels(name, handle, avatar_path)",
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });

  const cards: VideoCardData[] = (videos ?? []).map((v) => {
    const channel = v.channels;
    return {
      id: v.id,
      title: v.title,
      poster: posterSrc(v, { width: 640, height: 360 }),
      duration: v.duration_seconds,
      channelName: channel?.name ?? "Unknown",
      channelHandle: channel?.handle ?? "",
      avatarUrl: channel?.avatar_path
        ? `${urlEndpoint}/${channel.avatar_path}`
        : null,
      membersOnly: v.members_only,
      publishedAt: v.published_at,
    };
  });

  if (cards.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <span className="bg-surface-2 text-accent mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-2xl">
          ▸
        </span>
        <h1 className="text-fg text-lg font-medium">Nothing here yet</h1>
        <p className="text-muted mt-1 max-w-xs text-sm">
          Published videos will appear here. Head to the Studio to upload and
          publish your first one.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {cards.map((c) => (
        <VideoCard key={c.id} v={c} />
      ))}
    </div>
  );
}
