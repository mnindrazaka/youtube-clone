"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { upload } from "@imagekit/react";
import { createVideoRecord } from "@/app/(studio)/studio/upload/actions";

type Status = "ready" | "uploading" | "saving" | "done" | "error";

type Item = {
  id: string;
  file: File;
  title: string;
  membersOnly: boolean;
  duration: number | null;
  status: Status;
  progress: number;
  error?: string;
  videoId?: string;
};

function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement("video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      URL.revokeObjectURL(el.src);
      resolve(Number.isFinite(el.duration) ? el.duration : null);
    };
    el.onerror = () => resolve(null);
    el.src = URL.createObjectURL(file);
  });
}

function fmtDuration(s: number | null): string {
  if (s == null) return "—";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function Uploader() {
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const vids = Array.from(files).filter((f) => f.type.startsWith("video/"));
    const next: Item[] = vids.map((file) => ({
      id: crypto.randomUUID(),
      file,
      title: file.name.replace(/\.[^.]+$/, ""),
      membersOnly: false,
      duration: null,
      status: "ready",
      progress: 0,
    }));
    setItems((prev) => [...prev, ...next]);
    // Capture duration client-side (no transcoding).
    for (const it of next) {
      const d = await readDuration(it.file);
      setItems((prev) =>
        prev.map((p) => (p.id === it.id ? { ...p, duration: d } : p)),
      );
    }
  }, []);

  const patch = (id: string, u: Partial<Item>) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...u } : p)));

  async function uploadItem(it: Item) {
    try {
      patch(it.id, { status: "uploading", progress: 0, error: undefined });

      const auth = await fetch("/api/imagekit/auth").then((r) => {
        if (!r.ok) throw new Error("Could not get upload credentials.");
        return r.json();
      });

      const res = await upload({
        file: it.file,
        fileName: `${Date.now()}-${it.file.name}`,
        folder: "/videos",
        useUniqueFileName: true,
        isPrivateFile: it.membersOnly,
        tags: ["reel-video"],
        token: auth.token,
        expire: auth.expire,
        signature: auth.signature,
        publicKey: auth.publicKey,
        onProgress: (e) =>
          patch(it.id, { progress: Math.round((e.loaded / e.total) * 100) }),
      });

      if (!res.fileId || !res.filePath) {
        throw new Error("Upload did not return a file reference.");
      }

      patch(it.id, { status: "saving", progress: 100 });
      const videoId = await createVideoRecord({
        title: it.title,
        membersOnly: it.membersOnly,
        ikFileId: res.fileId,
        ikFilePath: res.filePath,
        durationSeconds: it.duration,
      });
      patch(it.id, { status: "done", videoId });
    } catch (err) {
      patch(it.id, {
        status: "error",
        error: err instanceof Error ? err.message : "Upload failed.",
      });
    }
  }

  const readyCount = items.filter((i) => i.status === "ready").length;

  return (
    <div className="flex flex-col gap-6">
      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
          dragging
            ? "border-accent bg-accent/5"
            : "border-border bg-surface hover:border-fg/25"
        }`}
      >
        <span className="bg-surface-2 text-accent mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-2xl">
          ↑
        </span>
        <p className="text-fg font-medium">Drag and drop videos here</p>
        <p className="text-muted mt-1 text-sm">
          or click to browse — ImageKit stores and streams them
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          multiple
          hidden
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
      </div>

      {/* Queue */}
      {items.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-fg text-sm font-medium">
              {items.length} file{items.length > 1 ? "s" : ""}
            </h2>
            {readyCount > 0 && (
              <button
                onClick={() =>
                  items.filter((i) => i.status === "ready").forEach(uploadItem)
                }
                className="bg-accent text-accent-fg rounded-lg px-3 py-1.5 text-sm font-semibold transition-opacity hover:opacity-90"
              >
                Upload {readyCount} ready
              </button>
            )}
          </div>

          {items.map((it) => (
            <div
              key={it.id}
              className="border-border bg-surface flex flex-col gap-3 rounded-xl border p-4"
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <input
                    value={it.title}
                    disabled={it.status !== "ready"}
                    onChange={(e) => patch(it.id, { title: e.target.value })}
                    className="bg-bg border-border focus:border-accent text-fg w-full rounded-md border px-2.5 py-1.5 text-sm outline-none transition-colors disabled:opacity-60"
                  />
                  <p className="text-muted mt-1 truncate text-xs">
                    {it.file.name} · {fmtDuration(it.duration)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  {it.status === "ready" && (
                    <button
                      onClick={() => uploadItem(it)}
                      className="border-border text-fg hover:border-fg/40 rounded-md border px-3 py-1.5 text-sm transition-colors"
                    >
                      Upload
                    </button>
                  )}
                  {(it.status === "uploading" || it.status === "saving") && (
                    <span className="text-muted text-xs">
                      {it.status === "saving" ? "Saving…" : `${it.progress}%`}
                    </span>
                  )}
                  {it.status === "done" && (
                    <Link
                      href={`/studio/videos/${it.videoId}`}
                      className="text-accent text-sm font-medium hover:underline"
                    >
                      Edit details →
                    </Link>
                  )}
                  {it.status === "error" && (
                    <button
                      onClick={() => uploadItem(it)}
                      className="text-accent text-sm hover:underline"
                    >
                      Retry
                    </button>
                  )}
                </div>
              </div>

              {it.status === "ready" && (
                <label className="text-muted flex w-fit items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={it.membersOnly}
                    onChange={(e) =>
                      patch(it.id, { membersOnly: e.target.checked })
                    }
                    className="accent-accent"
                  />
                  Members only (uploads as a private file — fixed at upload)
                </label>
              )}

              {(it.status === "uploading" || it.status === "saving") && (
                <div className="bg-surface-2 h-1.5 overflow-hidden rounded-full">
                  <div
                    className="bg-accent h-full rounded-full transition-[width] duration-200"
                    style={{ width: `${it.progress}%` }}
                  />
                </div>
              )}

              {it.status === "done" && (
                <p className="text-muted text-xs">
                  Uploaded{it.membersOnly ? " · members only" : ""} · saved as
                  draft
                </p>
              )}
              {it.status === "error" && (
                <p className="text-accent text-xs">{it.error}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
