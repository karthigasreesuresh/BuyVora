'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { ShoppingCart, Eye, Star } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  rating: number;
  stock: number;
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useApp();

  return (
    <div className="group relative bg-white dark:bg-[#171715] border border-stone-200/50 dark:border-stone-850/50 rounded-2xl overflow-hidden luxury-card flex flex-col h-full">
      {/* Product Image Wrapper */}
      <div className="relative aspect-square overflow-hidden bg-stone-100 dark:bg-stone-900/50">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Out of Stock Overlay */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center">
            <span className="text-white text-xs font-semibold tracking-widest uppercase border border-white/30 px-3 py-1.5 rounded-md">
              Sold Out
            </span>
          </div>
        )}

        {/* Hover Action Overlay */}
        {product.stock > 0 && (
          <div className="absolute inset-0 bg-stone-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <Link
              href={`/products/${product.id}`}
              className="p-3 bg-white text-stone-900 rounded-full hover:bg-[#c5a880] hover:text-white transition-colors duration-300 shadow-md"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </Link>
            <button
              onClick={() => addToCart(product)}
              className="p-3 bg-white text-stone-900 rounded-full hover:bg-[#c5a880] hover:text-white transition-colors duration-300 shadow-md"
              title="Add to Cart"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Category */}
        <span className="text-[10px] font-semibold tracking-[0.15em] text-[#c5a880] uppercase mb-1.5">
          {product.category}
        </span>

        {/* Title */}
        <h3 className="text-base font-semibold tracking-wide text-stone-850 dark:text-stone-150 mb-2 line-clamp-1 group-hover:text-[#c5a880] transition-colors duration-300">
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-4">
          <div className="flex items-center text-amber-500">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            {product.rating.toFixed(1)}
          </span>
          <span className="text-[10px] text-stone-400 dark:text-stone-500">
            ({product.stock} in stock)
          </span>
        </div>

        {/* Price & Add to Cart Footer */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-stone-100 dark:border-stone-800/40">
          <span className="text-lg font-bold text-stone-850 dark:text-stone-100">
            ${product.price.toFixed(2)}
          </span>
          
          {product.stock > 0 ? (
            <button
              onClick={() => addToCart(product)}
              className="text-xs font-semibold tracking-wider text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] dark:hover:text-[#c5a880] transition-colors flex items-center gap-1 focus:outline-none"
            >
              ADD TO CART
            </button>
          ) : (
            <span className="text-xs font-medium text-stone-450 dark:text-stone-550 uppercase">
              Out of Stock
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
