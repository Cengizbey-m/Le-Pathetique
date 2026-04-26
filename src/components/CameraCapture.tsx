"use client";

import { useCallback, useRef, useState } from "react";

const MAX_BYTES = 8 * 1024 * 1024;

export function CameraCapture({
  onCapture,
  disabled,
}: {
  onCapture: (dataUrl: string) => void;
  disabled?: boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ingest = useCallback(
    (file: File | null) => {
      setError(null);
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setError("That is not an image. Try again.");
        return;
      }
      if (file.size > MAX_BYTES) {
        setError("Image too large. 8MB max.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") onCapture(reader.result);
      };
      reader.onerror = () => setError("Could not read file.");
      reader.readAsDataURL(file);
    },
    [onCapture],
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) ingest(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`relative border-2 border-dashed border-black/60 bg-[var(--paper)] p-6 text-center transition sm:p-8 ${
        dragging ? "scale-[1.01] border-black bg-white" : ""
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <p className="font-serif text-xl uppercase tracking-widest sm:text-2xl">
        Submit your tragedy
      </p>
      <p className="mt-1 text-sm italic text-black/70">
        drop a photo here, or
      </p>

      <div className="mt-4 flex w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={() => cameraInput.current?.click()}
          className="min-h-[44px] border-2 border-black bg-black px-4 py-2 text-xs uppercase tracking-widest text-[var(--paper)] hover:bg-[var(--ink-red)]"
        >
          📸 Take photo
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="min-h-[44px] border-2 border-black bg-[var(--paper)] px-4 py-2 text-xs uppercase tracking-widest hover:bg-black hover:text-[var(--paper)]"
        >
          📁 Upload from device
        </button>
      </div>

      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => ingest(e.target.files?.[0] ?? null)}
      />
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => ingest(e.target.files?.[0] ?? null)}
      />

      {error && (
        <p className="mt-3 font-serif text-sm uppercase tracking-wider text-[var(--ink-red)]">
          {error}
        </p>
      )}
    </div>
  );
}
