"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPlaylist } from "@/app/(studio)/studio/playlists/actions";

export default function PlaylistCreateForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setPending(true);
    try {
      const id = await createPlaylist(title);
      router.push(`/studio/playlists/${id}`);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New playlist title"
        className="bg-surface border-border focus:border-accent text-fg w-56 rounded-lg border px-3 py-1.5 text-sm outline-none transition-colors"
      />
      <button
        type="submit"
        disabled={pending || !title.trim()}
        className="bg-accent text-accent-fg rounded-lg px-3 py-1.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Creating…" : "Create"}
      </button>
    </form>
  );
}
