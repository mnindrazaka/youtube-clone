import { ImageKit } from "@imagekit/nodejs";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Returns one-time upload credentials for the browser SDK. Gated to signed-in
 * creators so random visitors can't mint upload tokens for the account.
 * The private key never leaves the server.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY! });
  const { token, expire, signature } =
    client.helper.getAuthenticationParameters();

  return NextResponse.json({
    token,
    expire,
    signature,
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY,
  });
}
