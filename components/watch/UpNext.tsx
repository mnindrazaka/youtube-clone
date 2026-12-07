import Link from "next/link";
import { formatDuration } from "@/lib/format";

export type UpNextItem = {
  id: string;
  title: string;
  poster: string;
  duration: number | null;
  channelName: string;
};

export default function UpNext({
  items,
  listId,
  heading,
}: {
  items: UpNextItem[];
  listId?: string;
  heading: string;
}) {
  if (items.length === 0) return null;

  return (
    <aside className="flex flex-col gap-3">
      <h2 className="text-fg text-sm font-medium">{heading}</h2>
      <ul className="flex flex-col gap-2">
        {items.map((it) => (
          <li key={it.id}>
            <Link
              href={`/watch/${it.id}${listId ? `?list=${listId}` : ""}`}
              className="group hover:bg-surface flex gap-3 rounded-lg p-1 transition-colors"
            >
              <div className="bg-surface relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg">
                {it.poster && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={it.poster}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
                {it.duration != null && (
                  <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-medium tabular-nums text-white">
                    {formatDuration(it.duration)}
                  </span>
                )}
              </div>
              <div className="min-w-0 py-0.5">
                <h3 className="text-fg line-clamp-2 text-[13px] font-medium leading-snug">
                  {it.title}
                </h3>
                <p className="text-muted mt-1 text-xs">{it.channelName}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
