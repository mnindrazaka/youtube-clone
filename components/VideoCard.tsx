import Link from "next/link";
import { formatDuration, formatTimeAgo } from "@/lib/format";

export type VideoCardData = {
  id: string;
  title: string;
  poster: string;
  duration: number | null;
  channelName: string;
  channelHandle: string;
  avatarUrl: string | null;
  membersOnly: boolean;
  publishedAt: string | null;
  listId?: string;
};

function Avatar({
  name,
  url,
}: {
  name: string;
  url: string | null;
}) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className="h-9 w-9 rounded-full object-cover" />;
  }
  return (
    <span className="bg-surface-2 text-muted flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function VideoCard({ v }: { v: VideoCardData }) {
  return (
    <Link
      href={`/watch/${v.id}${v.listId ? `?list=${v.listId}` : ""}`}
      className="group block"
    >
      <div className="bg-surface relative aspect-video overflow-hidden rounded-xl">
        {v.poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={v.poster}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        )}
        {v.membersOnly && (
          <span className="absolute left-2 top-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur">
            Members
          </span>
        )}
        {v.duration != null && (
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white">
            {formatDuration(v.duration)}
          </span>
        )}
      </div>

      <div className="mt-3 flex gap-3">
        <Avatar name={v.channelName} url={v.avatarUrl} />
        <div className="min-w-0">
          <h3 className="text-fg line-clamp-2 text-sm font-medium leading-snug group-hover:text-white">
            {v.title}
          </h3>
          <p className="text-muted mt-1 text-[13px]">{v.channelName}</p>
          {v.publishedAt && (
            <p className="text-muted text-[13px]">{formatTimeAgo(v.publishedAt)}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
