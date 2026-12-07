"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addVideoToPlaylist } from "@/app/(studio)/studio/playlists/actions";

export type PickerVideo = { id: string; title: string; poster: string };

export default function AddVideoPicker({
  playlistId,
  videos,
}: {
  playlistId: string;
  videos: PickerVideo[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [adding, setAdding] = useState<string | null>(null);

  function add(videoId: string) {
    setAdding(videoId);
    startTransition(async () => {
      await addVideoToPlaylist(playlistId, videoId);
      router.refresh();
      setAdding(null);
    });
  }

  if (videos.length === 0) {
    return (
      <p className="text-muted text-sm">
        All your videos are already in this playlist.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {videos.map((v) => (
        <li
          key={v.id}
          className="border-border bg-surface flex items-center gap-3 rounded-lg border p-2"
        >
          <div className="bg-bg aspect-video w-20 shrink-0 overflow-hidden rounded">
            {v.poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.poster} alt="" className="h-full w-full object-cover" />
            )}
          </div>
          <span className="text-fg min-w-0 flex-1 truncate text-sm">{v.title}</span>
          <button
            onClick={() => add(v.id)}
            disabled={pending && adding === v.id}
            className="border-border text-fg hover:border-fg/40 shrink-0 rounded-md border px-3 py-1.5 text-sm transition-colors disabled:opacity-50"
          >
            {pending && adding === v.id ? "Adding…" : "Add"}
          </button>
        </li>
      ))}
    </ul>
  );
}
