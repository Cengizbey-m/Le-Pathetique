"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export function PolaroidPhoto({ src, caption }: { src: string; caption?: string }) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: -40, rotate: -8, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, rotate: -3, scale: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 14 }}
      className="polaroid mx-auto border-[12px] border-white bg-white pb-8 shadow-[6px_6px_0_0_rgba(0,0,0,0.3)]"
      style={{ width: "min(100%, 340px)" }}
    >
      <div className="relative aspect-square w-full">
        <Image
          src={src}
          alt={caption ?? "submitted dish"}
          fill
          unoptimized
          className="object-cover"
        />
        <div className="pointer-events-none absolute -top-4 left-1/2 h-6 w-16 -translate-x-1/2 rotate-2 bg-yellow-100/90 shadow" />
      </div>
      {caption && (
        <figcaption className="mt-3 px-2 text-center font-serif text-sm italic text-black/70 break-words">
          {caption}
        </figcaption>
      )}
    </motion.figure>
  );
}
