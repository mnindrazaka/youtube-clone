import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";

export default async function StudioDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const channel = await getOrCreateChannel(supabase, user!);

  // Scope to this creator's channel — RLS lets an authed user *see* every
  // published video, so an unscoped count would include other channels'.
  const { count } = await supabase
    .from("videos")
    .select("id", { count: "exact", head: true })
    .eq("channel_id", channel.id);

  return (
    <div>
      <h1 className="text-fg text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="text-muted mt-1 text-sm">Signed in as {user?.email}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border-border bg-surface rounded-xl border p-5">
          <p className="text-muted text-sm font-medium">Your videos</p>
          <p className="text-fg mt-2 text-3xl font-semibold">{count ?? 0}</p>
        </div>
        <Link
          href="/studio/upload"
          className="border-border bg-surface hover:border-accent/50 hover:bg-surface-2 group rounded-xl border p-5 transition-colors"
        >
          <p className="text-fg font-medium">Upload a video</p>
          <p className="text-muted mt-1 text-sm">
            Drag and drop — ImageKit handles the rest.
          </p>
        </Link>
        <Link
          href="/studio/videos"
          className="border-border bg-surface hover:border-accent/50 hover:bg-surface-2 rounded-xl border p-5 transition-colors"
        >
          <p className="text-fg font-medium">Manage videos</p>
          <p className="text-muted mt-1 text-sm">
            Edit details, pick thumbnails, publish.
          </p>
        </Link>
      </div>
    </div>
  );
}
