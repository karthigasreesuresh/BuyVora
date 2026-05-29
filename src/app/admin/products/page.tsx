import React, { Suspense } from 'react';
import { query } from '@/lib/db';
import ProductsClient from '@/components/ProductsClient';

export default async function AdminProductsPage() {
  let products = [];
  try {
    products = await query('SELECT * FROM products ORDER BY created_at DESC');
  } catch (error) {
    console.error('Error fetching admin products catalog:', error);
  }

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0c0c0b] min-h-screen">
      <Suspense fallback={<div className="p-8 text-center text-stone-400 font-light">Loading catalog management...</div>}>
        <ProductsClient initialProducts={products} />
      </Suspense>
    </div>
  );
}
