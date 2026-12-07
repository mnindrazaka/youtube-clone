import { ImageKit } from "@imagekit/nodejs";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { urlEndpoint } from "@/lib/imagekit";

export const runtime = "nodejs";

const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY! });

/**
 * The player's `signerFn` endpoint — called for every private (members-only)
 * resource it loads (video, poster, seek thumbnails). This is the media-layer
 * members gate: we only sign when a Supabase session exists (any logged-in
 * viewer is a member). Returns the signed URL as plain text.
 */
export async function POST(request: NextRequest) {
  let url: unknown;
  try {
    ({ url } = await request.json());
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }
  if (typeof url !== "string" || !url.startsWith("https://")) {
    return new NextResponse("Bad request", { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    // Not a member — refuse to sign. The private file stays unplayable.
    return new NextResponse("Forbidden", { status: 403 });
  }

  // src as an absolute URL → urlEndpoint is ignored; the exact resource is signed.
  const signed = client.helper.buildSrc({
    urlEndpoint,
    src: url,
    signed: true,
    expiresIn: 60 * 60,
  });

  return new NextResponse(signed, {
    headers: { "content-type": "text/plain" },
  });
}
