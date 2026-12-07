"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  updatePlaylistDetails,
  deletePlaylist,
} from "@/app/(studio)/studio/playlists/actions";

export default function PlaylistDetailsForm({
  playlistId,
  initialTitle,
  initialDescription,
}: {
  playlistId: string;
  initialTitle: string;
  initialDescription: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  const dirty = title !== initialTitle || description !== initialDescription;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updatePlaylistDetails(playlistId, { title, description });
      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-muted text-xs font-medium">Title</span>
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSaved(false);
          }}
          className="bg-bg border-border focus:border-accent text-fg rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-muted text-xs font-medium">Description</span>
        <textarea
          value={description}
          rows={3}
          onChange={(e) => {
            setDescription(e.target.value);
            setSaved(false);
          }}
          className="bg-bg border-border focus:border-accent text-fg resize-y rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors"
        />
      </label>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving || !dirty}
          className="bg-accent text-accent-fg rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        {saved && <span className="text-muted text-sm">Saved</span>}
        {confirming ? (
          <span className="ml-auto flex items-center gap-2">
            <span className="text-muted text-xs">Delete playlist?</span>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await deletePlaylist(playlistId);
                  router.push("/studio/playlists");
                  router.refresh();
                })
              }
              className="text-accent text-xs font-semibold hover:underline"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="text-muted hover:text-fg text-xs"
            >
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="text-muted hover:text-accent ml-auto text-sm transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
