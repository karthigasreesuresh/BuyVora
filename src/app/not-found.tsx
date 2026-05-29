'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#faf9f6] dark:bg-[#0c0c0b] text-[#1c1917] dark:text-[#f5f5f4] flex flex-col justify-center items-center px-6 py-12 text-center animate-fade-in">
      
      {/* 404 Icon Branding */}
      <div className="w-20 h-20 bg-[#c5a880]/15 rounded-full flex items-center justify-center text-[#c5a880] mb-8 border border-[#c5a880]/20">
        <Compass className="w-9 h-9 stroke-[1.5]" />
      </div>

      {/* 404 Code */}
      <span className="text-sm font-semibold tracking-[0.4em] text-[#c5a880] uppercase mb-4">
        ERROR CODE: 404
      </span>

      {/* Titles */}
      <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight leading-none mb-4 max-w-lg">
        Masterpiece Not Found
      </h1>
      
      <p className="text-sm sm:text-base text-stone-450 dark:text-stone-500 max-w-sm font-light leading-relaxed mb-10">
        The curated page or capsule release you are seeking does not exist or has been relocated to another gallery.
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-center w-full max-w-xs sm:max-w-none">
        <Link
          href="/"
          className="w-full sm:w-auto px-8 py-3.5 bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md"
        >
          <Home className="w-4 h-4" />
          RETURN HOME
        </Link>
        <Link
          href="/products"
          className="w-full sm:w-auto px-8 py-3.5 border border-stone-200 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-600 dark:text-stone-400 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300"
        >
          BROWSE CATALOG
        </Link>
      </div>

    </main>
  );
}
