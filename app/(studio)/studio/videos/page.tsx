import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";
import { posterSrc } from "@/lib/imagekit-server";
import { formatDuration } from "@/lib/format";

export default async function VideosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const channel = await getOrCreateChannel(supabase, user!);

  const { data: videos } = await supabase
    .from("videos")
    .select("*")
    .eq("channel_id", channel.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-fg text-2xl font-semibold tracking-tight">Videos</h1>
        <Link
          href="/studio/upload"
          className="bg-accent text-accent-fg rounded-lg px-3 py-1.5 text-sm font-semibold transition-opacity hover:opacity-90"
        >
          Upload
        </Link>
      </div>

      {!videos || videos.length === 0 ? (
        <div className="border-border mt-8 rounded-xl border border-dashed p-12 text-center">
          <p className="text-fg font-medium">No videos yet</p>
          <p className="text-muted mt-1 text-sm">
            Upload your first video to get started.
          </p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2">
          {videos.map((v) => (
            <li key={v.id}>
              <Link
                href={`/studio/videos/${v.id}`}
                className="border-border bg-surface hover:border-fg/20 hover:bg-surface-2 flex items-center gap-4 rounded-xl border p-3 transition-colors"
              >
                <div className="bg-bg relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg">
                  {v.ik_file_path ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={posterSrc(v, { width: 320, height: 180 })}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                  {v.duration_seconds != null && (
                    <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white tabular-nums">
                      {formatDuration(v.duration_seconds)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-fg truncate font-medium">{v.title}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                        v.status === "published"
                          ? "bg-accent/15 text-accent"
                          : "bg-surface-2 text-muted"
                      }`}
                    >
                      {v.status === "published" ? "Published" : "Draft"}
                    </span>
                    {v.members_only && (
                      <span className="bg-surface-2 text-muted rounded px-1.5 py-0.5 text-[11px] font-medium">
                        Members only
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-muted shrink-0 text-sm">Edit →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
