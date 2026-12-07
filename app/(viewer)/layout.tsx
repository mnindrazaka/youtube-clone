import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function ViewerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-border bg-bg/85 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="text-accent text-xl leading-none">▸</span>
            <span className="text-fg">Reel</span>
          </Link>
          <div className="ml-auto flex items-center gap-2 text-sm">
            {user ? (
              <Link
                href="/studio"
                className="border-border text-fg hover:border-fg/40 rounded-full border px-4 py-1.5 transition-colors"
              >
                Studio
              </Link>
            ) : (
              <Link
                href="/login"
                className="bg-accent text-accent-fg rounded-full px-4 py-1.5 font-medium transition-opacity hover:opacity-90"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
