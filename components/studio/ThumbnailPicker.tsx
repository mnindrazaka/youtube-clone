"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { setThumbnailOffset } from "@/app/(studio)/studio/videos/actions";
import { formatDuration } from "@/lib/format";

export default function ThumbnailPicker({
  videoId,
  playbackUrl,
  duration,
  initialOffset,
}: {
  videoId: string;
  playbackUrl: string;
  duration: number | null;
  initialOffset: number;
}) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [offset, setOffset] = useState(initialOffset);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const max = duration && duration > 0 ? duration : 0;

  function scrub(value: number) {
    setOffset(value);
    setSaved(false);
    if (videoRef.current) videoRef.current.currentTime = value;
  }

  async function save() {
    setSaving(true);
    try {
      await setThumbnailOffset(videoId, offset);
      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-bg border-border overflow-hidden rounded-xl border">
        <video
          ref={videoRef}
          src={playbackUrl}
          preload="metadata"
          playsInline
          muted
          onLoadedMetadata={(e) => {
            e.currentTarget.currentTime = initialOffset;
          }}
          className="aspect-video w-full bg-black object-contain"
        />
      </div>

      <input
        type="range"
        min={0}
        max={max}
        step={0.1}
        value={offset}
        onChange={(e) => scrub(Number(e.target.value))}
        disabled={max === 0}
        className="accent-accent w-full"
      />

      <div className="flex items-center justify-between">
        <span className="text-muted text-xs tabular-nums">
          Frame at {formatDuration(offset)}
          {max ? ` / ${formatDuration(max)}` : ""}
        </span>
        <div className="flex items-center gap-3">
          {saved && <span className="text-muted text-xs">Saved</span>}
          <button
            onClick={save}
            disabled={saving || max === 0}
            className="bg-accent text-accent-fg rounded-lg px-3 py-1.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Use this frame"}
          </button>
        </div>
      </div>
    </div>
  );
}
