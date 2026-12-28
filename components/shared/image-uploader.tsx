"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { uploadImage, type UploadFolder } from "@/lib/api/master-data";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

interface ImageUploaderProps {
  folder: UploadFolder;
  value: { url: string; publicId: string | null } | null;
  onChange: (value: { url: string; publicId: string | null } | null) => void;
  label?: string;
  required?: boolean;
  error?: string;
}

export function ImageUploader({
  folder,
  value,
  onChange,
  label = "Image",
  required = false,
  error,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError("Select a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const res = await uploadImage(file, folder);
      onChange({ url: res.image.url, publicId: res.image.publicId });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Upload failed. Try again."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-[var(--foreground)]">
        {label}
        {required && <span className="ml-1 text-[var(--danger)]">*</span>}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {value?.url ? (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]/50 p-3">
          <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-white">
            <Image
              src={value.url}
              alt="Uploaded preview"
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {uploading ? "Uploading..." : "Replace"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={uploading}
              onClick={() => onChange(null)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--muted)]/40 px-4 py-7 text-sm text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[var(--primary)]" aria-hidden="true" />
          ) : (
            <ImagePlus className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          )}
          <span className="font-medium text-[var(--foreground)]">
            {uploading ? "Uploading to Cloudinary..." : "Upload image"}
          </span>
          <span className="text-xs">JPEG, PNG, or WebP up to 5 MB</span>
        </button>
      )}

      {(uploadError || error) && (
        <p role="alert" className="text-xs font-medium text-[var(--danger)]">
          {uploadError ?? error}
        </p>
      )}
    </div>
  );
}
