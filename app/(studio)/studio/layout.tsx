import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateChannel } from "@/lib/channel";

const NAV = [
  { href: "/studio", label: "Dashboard" },
  { href: "/studio/upload", label: "Upload" },
  { href: "/studio/videos", label: "Videos" },
  { href: "/studio/playlists", label: "Playlists" },
];

export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const channel = await getOrCreateChannel(supabase, user);

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-border bg-surface/80 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
          <Link
            href="/studio"
            className="flex shrink-0 items-center gap-2 font-semibold"
          >
            <span className="text-accent text-lg leading-none">▸</span>
            <span className="text-fg">Studio</span>
          </Link>
          <nav className="flex min-w-0 items-center gap-1 overflow-x-auto text-sm [scrollbar-width:none]">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted hover:text-fg hover:bg-surface-2 shrink-0 rounded-md px-3 py-1.5 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <Link
              href={`/channel/${channel.handle}`}
              className="text-muted hover:text-fg hidden text-sm transition-colors sm:inline"
            >
              @{channel.handle}
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="border-border text-muted hover:text-fg hover:border-fg/30 rounded-md border px-3 py-1.5 text-sm transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
