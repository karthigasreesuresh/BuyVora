import React, { Suspense } from 'react';
import CheckoutClient from '@/components/CheckoutClient';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
  return (
    <div className="bg-[#faf9f6] dark:bg-[#0f0f0e] min-h-screen py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-stone-450 hover:text-[#c5a880] uppercase transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            BACK TO BAG
          </Link>
        </div>

        {/* Page Title */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
            Checkout
          </h1>
          <p className="text-sm text-stone-500 font-light mt-2">
            Complete your purchase details below.
          </p>
        </div>

        <Suspense fallback={
          <div className="text-center py-10 text-stone-400 font-light">
            Loading checkout form...
          </div>
        }>
          <CheckoutClient />
        </Suspense>

      </div>
    </div>
  );
}
