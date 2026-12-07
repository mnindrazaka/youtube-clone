import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";
import PlaylistCreateForm from "@/components/studio/PlaylistCreateForm";

export default async function PlaylistsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const channel = await getOrCreateChannel(supabase, user!);

  const { data: playlists } = await supabase
    .from("playlists")
    .select("id, title, description, playlist_items(count)")
    .eq("channel_id", channel.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-fg text-2xl font-semibold tracking-tight">Playlists</h1>
        <PlaylistCreateForm />
      </div>

      {!playlists || playlists.length === 0 ? (
        <div className="border-border mt-8 rounded-xl border border-dashed p-12 text-center">
          <p className="text-fg font-medium">No playlists yet</p>
          <p className="text-muted mt-1 text-sm">
            Create one above, then add videos to it.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {playlists.map((p) => {
            const count = p.playlist_items?.[0]?.count ?? 0;
            return (
              <li key={p.id}>
                <Link
                  href={`/studio/playlists/${p.id}`}
                  className="border-border bg-surface hover:border-fg/20 hover:bg-surface-2 block rounded-xl border p-4 transition-colors"
                >
                  <p className="text-fg font-medium">{p.title}</p>
                  <p className="text-muted mt-1 text-sm">
                    {count} video{count === 1 ? "" : "s"}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
