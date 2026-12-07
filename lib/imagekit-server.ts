/*
 * Server-only ImageKit signing. Members-only videos are PRIVATE files and can
 * only be delivered via signed URLs; public videos use plain (cacheable) URLs.
 * Uses the private key, so this module must never be imported by client code.
 */
import { ImageKit } from "@imagekit/nodejs";
import { urlEndpoint, videoUrl, thumbUrl } from "@/lib/imagekit";

const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY! });

const SIGNED_TTL_SECONDS = 60 * 60; // 1 hour

type Vid = {
  ik_file_path: string | null;
  ik_is_private: boolean;
  thumbnail_offset?: number | null;
};

export function signedVideoUrl(filePath: string): string {
  return client.helper.buildSrc({
    urlEndpoint,
    src: filePath,
    signed: true,
    expiresIn: SIGNED_TTL_SECONDS,
  });
}

export function signedThumbUrl(
  filePath: string,
  { offset = 0, width = 480, height = 270 } = {},
): string {
  return client.helper.buildSrc({
    urlEndpoint,
    src: `${filePath}/ik-thumbnail.jpg`,
    transformation: [{ raw: `so-${offset},w-${width},h-${height}` }],
    signed: true,
    expiresIn: SIGNED_TTL_SECONDS,
  });
}

/** Playable source for a video — signed when private, plain when public. */
export function playbackSrc(v: Vid): string {
  if (!v.ik_file_path) return "";
  return v.ik_is_private ? signedVideoUrl(v.ik_file_path) : videoUrl(v.ik_file_path);
}

/** Poster/thumbnail at the picked frame — signed when private, plain when public. */
export function posterSrc(
  v: Vid,
  size: { width?: number; height?: number } = {},
): string {
  if (!v.ik_file_path) return "";
  const offset = v.thumbnail_offset ?? 0;
  return v.ik_is_private
    ? signedThumbUrl(v.ik_file_path, { offset, ...size })
    : thumbUrl(v.ik_file_path, { offset, ...size });
}

/** Deletes the underlying ImageKit file (best-effort). */
export async function deleteImageKitFile(fileId: string): Promise<void> {
  await client.files.delete(fileId);
}
