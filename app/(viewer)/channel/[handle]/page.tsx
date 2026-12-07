import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { posterSrc } from "@/lib/imagekit-server";
import { urlEndpoint } from "@/lib/imagekit";
import VideoCard, { type VideoCardData } from "@/components/VideoCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("channels")
    .select("name")
    .eq("handle", handle)
    .maybeSingle();
  return { title: data?.name ?? "Channel" };
}

export default async function ChannelPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const supabase = await createClient();

  const { data: channel } = await supabase
    .from("channels")
    .select("id, name, handle, avatar_path")
    .eq("handle", handle)
    .maybeSingle();
  if (!channel) notFound();

  const { data: videos } = await supabase
    .from("videos")
    .select(
      "id, title, duration_seconds, thumbnail_offset, members_only, ik_file_path, ik_is_private, published_at",
    )
    .eq("status", "published")
    .eq("channel_id", channel.id)
    .order("published_at", { ascending: false });

  const cards: VideoCardData[] = (videos ?? []).map((v) => ({
    id: v.id,
    title: v.title,
    poster: posterSrc(v, { width: 640, height: 360 }),
    duration: v.duration_seconds,
    channelName: channel.name,
    channelHandle: channel.handle,
    avatarUrl: channel.avatar_path ? `${urlEndpoint}/${channel.avatar_path}` : null,
    membersOnly: v.members_only,
    publishedAt: v.published_at,
  }));

  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        <span className="bg-surface-2 text-fg flex h-16 w-16 items-center justify-center rounded-full text-2xl font-semibold">
          {channel.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <h1 className="text-fg text-2xl font-semibold tracking-tight">
            {channel.name}
          </h1>
          <p className="text-muted text-sm">@{channel.handle}</p>
        </div>
      </div>

      {cards.length === 0 ? (
        <p className="text-muted text-sm">No published videos yet.</p>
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
