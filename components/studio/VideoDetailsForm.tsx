"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateVideoDetails } from "@/app/(studio)/studio/videos/actions";

export default function VideoDetailsForm({
  videoId,
  initialTitle,
  initialDescription,
}: {
  videoId: string;
  initialTitle: string;
  initialDescription: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const dirty =
    title !== initialTitle || description !== initialDescription;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updateVideoDetails(videoId, { title, description });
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
          rows={5}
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
          {saving ? "Saving…" : "Save details"}
        </button>
        {saved && <span className="text-muted text-sm">Saved</span>}
      </div>
    </form>
  );
}
