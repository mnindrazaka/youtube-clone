"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  reorderPlaylist,
  removePlaylistItem,
} from "@/app/(studio)/studio/playlists/actions";
import { formatDuration } from "@/lib/format";

export type EditorItem = {
  id: string;
  title: string;
  poster: string;
  duration: number | null;
};

export default function PlaylistEditor({
  playlistId,
  items: initial,
}: {
  playlistId: string;
  items: EditorItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  async function persist(order: EditorItem[]) {
    setSaving(true);
    try {
      await reorderPlaylist(
        playlistId,
        order.map((i) => i.id),
      );
    } finally {
      setSaving(false);
    }
  }

  function onDrop(toIndex: number) {
    if (dragIndex === null || dragIndex === toIndex) return;
    const next = [...items];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(toIndex, 0, moved);
    setDragIndex(null);
    setItems(next);
    persist(next);
  }

  async function remove(itemId: string) {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    await removePlaylistItem(itemId, playlistId);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <p className="text-muted text-sm">
        No videos in this playlist yet. Add some from the right.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-muted text-xs">Drag to reorder</p>
        {saving && <span className="text-muted text-xs">Saving order…</span>}
      </div>
      <ul className="flex flex-col gap-2">
        {items.map((it, index) => (
          <li
            key={it.id}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => onDrop(index)}
            className="border-border bg-surface hover:border-fg/20 flex items-center gap-3 rounded-lg border p-2 transition-colors"
          >
            <span className="text-muted cursor-grab select-none px-1 text-lg leading-none">
              ⋮⋮
            </span>
            <span className="text-muted w-5 text-center text-xs tabular-nums">
              {index + 1}
            </span>
            <div className="bg-bg relative aspect-video w-24 shrink-0 overflow-hidden rounded">
              {it.poster && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.poster} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <span className="text-fg min-w-0 flex-1 truncate text-sm">
              {it.title}
            </span>
            <span className="text-muted shrink-0 text-xs tabular-nums">
              {formatDuration(it.duration)}
            </span>
            <button
              onClick={() => remove(it.id)}
              className="text-muted hover:text-accent shrink-0 px-2 text-sm transition-colors"
              aria-label="Remove from playlist"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
