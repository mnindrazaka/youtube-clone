import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";
import { playbackSrc, posterSrc } from "@/lib/imagekit-server";
import { formatDuration } from "@/lib/format";
import ThumbnailPicker from "@/components/studio/ThumbnailPicker";
import VideoDetailsForm from "@/components/studio/VideoDetailsForm";
import VideoActions from "@/components/studio/VideoActions";

export default async function EditVideoPage({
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

  const { data: video } = await supabase
    .from("videos")
    .select("*")
    .eq("id", id)
    .eq("channel_id", channel.id)
    .maybeSingle();

  if (!video) notFound();

  const published = video.status === "published";

  return (
    <div>
      <Link
        href="/studio/videos"
        className="text-muted hover:text-fg text-sm transition-colors"
      >
        ← Videos
      </Link>

      {!video.ik_file_path ? (
        <p className="text-muted mt-6">This upload is missing its media file.</p>
      ) : (
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Left: media + thumbnail picker */}
          <div className="flex flex-col gap-4">
            <h2 className="text-fg text-sm font-medium">Thumbnail frame</h2>
            <ThumbnailPicker
              videoId={video.id}
              playbackUrl={playbackSrc(video)}
              duration={video.duration_seconds}
              initialOffset={video.thumbnail_offset ?? 0}
            />
            <div>
              <p className="text-muted mb-2 text-xs font-medium">
                Current thumbnail
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={posterSrc(video, { width: 480, height: 270 })}
                alt=""
                className="border-border aspect-video w-64 rounded-lg border object-cover"
              />
            </div>
          </div>

          {/* Right: details + status + actions */}
          <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded px-2 py-0.5 text-xs font-medium ${
                  published
                    ? "bg-accent/15 text-accent"
                    : "bg-surface-2 text-muted"
                }`}
              >
                {published ? "Published" : "Draft"}
              </span>
              <span className="bg-surface-2 text-muted rounded px-2 py-0.5 text-xs font-medium">
                {video.members_only ? "Members only" : "Public"}
              </span>
              <span className="text-muted text-xs">
                {formatDuration(video.duration_seconds)}
              </span>
            </div>

            <VideoDetailsForm
              videoId={video.id}
              initialTitle={video.title}
              initialDescription={video.description ?? ""}
            />

            <div className="border-border border-t pt-6">
              <VideoActions videoId={video.id} published={published} />
              {video.members_only && (
                <p className="text-muted mt-3 text-xs leading-relaxed">
                  Members-only is fixed at upload (the file is private in
                  ImageKit). To change it, re-upload the video.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
