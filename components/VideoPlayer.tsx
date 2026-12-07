"use client";

import { useEffect, useRef } from "react";
import "@imagekit/video-player/styles.css";

async function signViaRoute(url: string): Promise<string> {
  const res = await fetch("/api/imagekit/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) throw new Error("Not authorized to play this video.");
  return res.text();
}

/**
 * Uses ImageKit's imperative `videoPlayer()` API (built on Video.js) rather than
 * the beta React wrapper: the wrapper mishandles React's mount/unmount and throws
 * "insertBefore of null". Here we fully create + dispose the player ourselves, so
 * React StrictMode's double-mount and video changes are handled cleanly.
 */
export default function VideoPlayer({
  src,
  title,
  description,
  poster,
  isPrivate,
  imagekitId,
  chapters,
}: {
  src: string;
  title: string;
  description?: string | null;
  poster?: string;
  isPrivate: boolean;
  imagekitId: string;
  chapters?: unknown;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);

  useEffect(() => {
    let disposed = false;

    (async () => {
      const { videoPlayer } = await import("@imagekit/video-player");
      const host = containerRef.current;
      if (disposed || !host) return;

      // Fresh <video> each init so a disposed element is never reused.
      const videoEl = document.createElement("video");
      videoEl.className = "video-js vjs-big-play-centered";
      videoEl.setAttribute("playsinline", "");
      host.appendChild(videoEl);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ikOptions: any = {
        imagekitId,
        seekThumbnails: true,
        floatingWhenNotVisible: "right",
        abs: { protocol: "hls", sr: [360, 480, 720, 1080] },
        analytics: {},
        maxTries: 5,
        videoTimeoutInMS: 55000,
      };
      if (isPrivate) ikOptions.signerFn = signViaRoute;

      const player = videoPlayer(videoEl, ikOptions, {
        controls: true,
        fluid: true,
        aspectRatio: "16:9",
        preload: "metadata",
      });
      playerRef.current = player;

      player.src({
        src,
        info: { title, description: description ?? "" },
        chapters: chapters ?? true,
        ...(poster ? { poster: { src: poster } } : {}),
      });
    })();

    return () => {
      disposed = true;
      try {
        playerRef.current?.dispose?.();
      } catch {
        // player may already be torn down
      }
      playerRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
    // Re-init when the video or its privacy changes.
  }, [src, isPrivate, imagekitId, title, description, poster, chapters]);

  return (
    <div
      ref={containerRef}
      className="ik-player overflow-hidden rounded-xl bg-black"
    />
  );
}
