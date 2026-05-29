import React, { Suspense } from 'react';
import { query } from '@/lib/db';
import CatalogClient from '@/components/CatalogClient';

interface PageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    priceMin?: string;
    priceMax?: string;
    ratingMin?: string;
    sortBy?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  // Await the searchParams as per Next.js 15 conventions
  const resolvedParams = await searchParams;
  const search = resolvedParams.search || '';
  const category = resolvedParams.category || '';
  const priceMin = resolvedParams.priceMin || '';
  const priceMax = resolvedParams.priceMax || '';
  const ratingMin = resolvedParams.ratingMin || '';
  const sortBy = resolvedParams.sortBy || '';

  // 1. Build dynamic query for products
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params: any[] = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  
  if (priceMin) {
    const min = parseFloat(priceMin);
    if (!isNaN(min)) {
      sql += ' AND price >= ?';
      params.push(min);
    }
  }
  
  if (priceMax) {
    const max = parseFloat(priceMax);
    if (!isNaN(max)) {
      sql += ' AND price <= ?';
      params.push(max);
    }
  }
  
  if (ratingMin) {
    const rat = parseFloat(ratingMin);
    if (!isNaN(rat)) {
      sql += ' AND rating >= ?';
      params.push(rat);
    }
  }
  
  if (search) {
    sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ?)';
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern);
  }

  // Sort order
  if (sortBy === 'price-asc') {
    sql += ' ORDER BY price ASC';
  } else if (sortBy === 'price-desc') {
    sql += ' ORDER BY price DESC';
  } else if (sortBy === 'rating-desc') {
    sql += ' ORDER BY rating DESC';
  } else {
    sql += ' ORDER BY created_at DESC';
  }

  let products: any[] = [];
  let categories: string[] = [];

  try {
    // Run queries
    products = await query(sql, params);
    
    // Fetch unique categories dynamically from products table
    const categoryRows = await query('SELECT DISTINCT category FROM products ORDER BY category ASC');
    categories = categoryRows.map((row: any) => row.category || row.CATEGORY);
  } catch (error) {
    console.error('Error fetching database products for page:', error);
  }

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0f0f0e] min-h-screen">
      <Suspense fallback={<div className="p-8 text-center text-stone-400 font-light">Loading products catalog...</div>}>
        <CatalogClient products={products} categories={categories} />
      </Suspense>
    </div>
  );
}
