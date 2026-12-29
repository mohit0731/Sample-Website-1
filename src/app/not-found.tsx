import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-5">
      <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
        404 — Page Not Found
      </p>
      <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight">
        Archive Entry Missing
      </h1>
      <p className="text-xs sm:text-sm text-obsidian/65 leading-relaxed">
        The garment or page you requested could not be located. Explore our
        active collection below.
      </p>
      <div className="pt-2">
        <Link
          href="/shop"
          className="inline-block px-7 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-medium"
        >
          Return To Shop
        </Link>
      </div>
    </div>
  );
}
