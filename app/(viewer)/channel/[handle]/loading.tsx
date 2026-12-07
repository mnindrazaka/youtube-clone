import { Skeleton, VideoGridSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3.5 w-24" />
        </div>
      </div>
      <VideoGridSkeleton count={8} />
    </div>
  );
}
