import Uploader from "@/components/Uploader";

export default function UploadPage() {
  return (
    <div>
      <h1 className="text-fg text-2xl font-semibold tracking-tight">Upload</h1>
      <p className="text-muted mt-1 text-sm">
        Drop your videos — they upload straight to ImageKit and land as drafts.
      </p>
      <div className="mt-6">
        <Uploader />
      </div>
    </div>
  );
}
