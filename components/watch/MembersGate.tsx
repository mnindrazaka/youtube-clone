import Link from "next/link";

export default function MembersGate({
  title,
  channelName,
}: {
  title: string;
  channelName: string;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <span className="bg-surface-2 text-accent mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl">
        ⌾
      </span>
      <h1 className="text-fg text-xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted mt-2 text-sm">
        This is a members-only video from {channelName}. Sign in to watch.
      </p>
      <Link
        href="/login"
        className="bg-accent text-accent-fg mt-6 rounded-full px-5 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
      >
        Sign in to watch
      </Link>
    </div>
  );
}
