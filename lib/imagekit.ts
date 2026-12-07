/*
 * ImageKit URL helpers. ImageKit owns the entire media layer — we only ever
 * compose URLs against a stored file path. No bytes, renditions, or thumbnails
 * are produced by our code.
 */

export const IMAGEKIT_ID = process.env.NEXT_PUBLIC_IMAGEKIT_ID ?? "";

/** e.g. https://ik.imagekit.io/<imagekit-id> */
export const urlEndpoint =
  process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ??
  (IMAGEKIT_ID ? `https://ik.imagekit.io/${IMAGEKIT_ID}` : "");

function joinPath(filePath: string): string {
  const clean = filePath.startsWith("/") ? filePath.slice(1) : filePath;
  return `${urlEndpoint}/${clean}`;
}

/** Playable video URL for a stored ImageKit file path. */
export function videoUrl(filePath: string): string {
  return joinPath(filePath);
}

type ThumbOptions = {
  /** Start offset in seconds — the frame the creator picked in the studio. */
  offset?: number;
  width?: number;
  height?: number;
};

/**
 * Thumbnail for a specific frame of a video via ImageKit's `ik-thumbnail.jpg`
 * endpoint. `so` is the start offset (seconds). Independent of the ABS stream,
 * so the ABS transform restrictions do not apply here.
 */
export function thumbUrl(
  filePath: string,
  { offset = 0, width = 480, height = 270 }: ThumbOptions = {},
): string {
  const tr = [`so-${offset}`, `w-${width}`, `h-${height}`].join(",");
  return `${joinPath(filePath)}/ik-thumbnail.jpg?tr=${tr}`;
}
