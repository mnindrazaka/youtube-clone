import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { urlEndpoint, thumbUrl } from "@/lib/imagekit";
import { posterSrc } from "@/lib/imagekit-server";
import { formatTimeAgo } from "@/lib/format";
import VideoPlayer from "@/components/VideoPlayer";
import UpNext, { type UpNextItem } from "@/components/watch/UpNext";
import MembersGate from "@/components/watch/MembersGate";

const IK_ID = process.env.NEXT_PUBLIC_IMAGEKIT_ID!;

const VIDEO_FIELDS =
  "id, title, duration_seconds, thumbnail_offset, members_only, ik_file_path, ik_is_private, channels(name)";

type SidebarVideo = {
  id: string;
  title: string;
  duration_seconds: number | null;
  thumbnail_offset: number | null;
  members_only: boolean;
  ik_file_path: string | null;
  ik_is_private: boolean;
  channels: { name: string } | null;
};

function toItems(rows: SidebarVideo[], excludeId: string): UpNextItem[] {
  return rows
    .filter((v) => v && v.ik_file_path && v.id !== excludeId)
    .map((v) => ({
      id: v.id,
      title: v.title,
      poster: posterSrc(v, { width: 320, height: 180 }),
      duration: v.duration_seconds,
      channelName: v.channels?.name ?? "",
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("videos")
    .select("title, description")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  return {
    title: data?.title ?? "Video",
    description: data?.description ?? undefined,
  };
}

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ list?: string | string[] }>;
}) {
  const { id } = await params;
  const { list: listParam } = await searchParams;
  const list = typeof listParam === "string" ? listParam : undefined;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: video } = await supabase
    .from("videos")
    .select(
      "id, title, description, chapters, duration_seconds, thumbnail_offset, members_only, ik_file_path, ik_is_private, published_at, channel_id, channels(name, handle, avatar_path)",
    )
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (!video) {
    // Members-only + logged out looks the same as "absent" under RLS; use the
    // gate function to tell them apart.
    if (!user) {
      const { data: gate } = await supabase.rpc("get_members_gate", { vid: id });
      const g = gate?.[0];
      if (g) return <MembersGate title={g.title} channelName={g.channel_name} />;
    }
    notFound();
  }

  if (!video.ik_file_path) notFound();

  const channel = video.channels;
  const isPrivate = video.ik_is_private;
  const src = `${urlEndpoint}${video.ik_file_path}`;
  const poster = thumbUrl(video.ik_file_path, {
    offset: video.thumbnail_offset ?? 0,
    width: 1280,
    height: 720,
  });

  // Sidebar: a playlist (when ?list=) or recent videos from the same channel.
  let items: UpNextItem[] = [];
  let heading = "More from this channel";
  let listId: string | undefined;

  if (list) {
    const { data: pl } = await supabase
      .from("playlists")
      .select("title")
      .eq("id", list)
      .maybeSingle();
    const { data: rows } = await supabase
      .from("playlist_items")
      .select(`position, videos(${VIDEO_FIELDS})`)
      .eq("playlist_id", list)
      .order("position", { ascending: true });
    const vids = (rows ?? [])
      .map((r) => r.videos as SidebarVideo | null)
      .filter((v): v is SidebarVideo => v != null);
    items = toItems(vids, video.id);
    heading = pl?.title ? `Playlist · ${pl.title}` : "Playlist";
    listId = list;
  } else {
    const { data: rows } = await supabase
      .from("videos")
      .select(VIDEO_FIELDS)
      .eq("status", "published")
      .eq("channel_id", video.channel_id)
      .neq("id", video.id)
      .order("published_at", { ascending: false })
      .limit(12);
    items = toItems((rows ?? []) as SidebarVideo[], video.id);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <VideoPlayer
          src={src}
          title={video.title}
          description={video.description}
          poster={poster}
          isPrivate={isPrivate}
          imagekitId={IK_ID}
          chapters={video.chapters ?? undefined}
        />

        <h1 className="text-fg mt-4 text-xl font-semibold leading-snug tracking-tight">
          {video.title}
        </h1>

        <div className="border-border mt-3 flex items-center gap-3 border-b pb-4">
          <Link
            href={channel ? `/channel/${channel.handle}` : "#"}
            className="flex items-center gap-3"
          >
            <span className="bg-surface-2 text-muted flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
              {(channel?.name ?? "?").charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="text-fg text-sm font-medium">{channel?.name}</p>
              <p className="text-muted text-xs">
                {video.published_at ? formatTimeAgo(video.published_at) : ""}
              </p>
            </div>
          </Link>
          {video.members_only && (
            <span className="bg-surface-2 text-muted ml-auto rounded-full px-3 py-1 text-xs font-medium">
              Members only
            </span>
          )}
        </div>

        {video.description && (
          <div className="bg-surface mt-4 rounded-xl p-4">
            <p className="text-fg/90 whitespace-pre-wrap text-sm leading-relaxed">
              {video.description}
            </p>
          </div>
        )}
      </div>

      <UpNext items={items} listId={listId} heading={heading} />
    </div>
  );
}
