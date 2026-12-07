"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setPublished, deleteVideo } from "@/app/(studio)/studio/videos/actions";

export default function VideoActions({
  videoId,
  published,
}: {
  videoId: string;
  published: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function togglePublish() {
    startTransition(async () => {
      await setPublished(videoId, !published);
      router.refresh();
    });
  }

  function onDelete() {
    startTransition(async () => {
      await deleteVideo(videoId);
      router.push("/studio/videos");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={togglePublish}
        disabled={pending}
        className={
          published
            ? "border-border text-fg hover:border-fg/40 rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
            : "bg-accent text-accent-fg rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
        }
      >
        {pending ? "Working…" : published ? "Unpublish" : "Publish"}
      </button>

      {confirming ? (
        <div className="border-border bg-surface flex items-center gap-2 rounded-lg border p-3">
          <span className="text-muted text-xs">Delete permanently?</span>
          <button
            onClick={onDelete}
            disabled={pending}
            className="text-accent text-xs font-semibold hover:underline disabled:opacity-50"
          >
            Yes, delete
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="text-muted hover:text-fg text-xs"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="text-muted hover:text-accent text-left text-sm transition-colors"
        >
          Delete video
        </button>
      )}
    </div>
  );
}
