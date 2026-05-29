'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Minus, Plus, ShoppingBag, AlertCircle } from 'lucide-react';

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

export default function ProductDetailActions({ product }: { product: Product }) {
  const { addToCart } = useApp();
  const [quantity, setQuantity] = useState(1);

  const handleDecrease = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const handleAdd = () => {
    addToCart(product, quantity);
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="space-y-6">
      
      {/* Stock warning */}
      {product.stock > 0 && product.stock <= 5 && (
        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 px-4 py-3 rounded-xl border border-amber-200/50 dark:border-amber-900/30 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Only {product.stock} items left in stock. Order soon!</span>
        </div>
      )}

      {/* Interactive Actions Grid */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch">
        
        {/* Quantity Select Block */}
        {!isOutOfStock && (
          <div className="flex items-center justify-between border border-stone-200 dark:border-stone-800 rounded-xl px-4 py-3 bg-stone-50 dark:bg-stone-900 min-w-[140px]">
            <button
              onClick={handleDecrease}
              disabled={quantity <= 1}
              className="p-1 hover:text-[#c5a880] disabled:text-stone-300 dark:disabled:text-stone-750 transition-colors focus:outline-none"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-stone-800 dark:text-stone-200 select-none">
              {quantity}
            </span>
            <button
              onClick={handleIncrease}
              disabled={quantity >= product.stock}
              className="p-1 hover:text-[#c5a880] disabled:text-stone-300 dark:disabled:text-stone-750 transition-colors focus:outline-none"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Add to Cart CTA */}
        {isOutOfStock ? (
          <button
            disabled
            className="w-full sm:flex-grow py-4 px-8 bg-stone-250 dark:bg-stone-850 text-stone-400 dark:text-stone-600 font-semibold text-sm tracking-wider uppercase rounded-xl cursor-not-allowed text-center"
          >
            SOLD OUT
          </button>
        ) : (
          <button
            onClick={handleAdd}
            className="w-full sm:flex-grow py-4 px-8 bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white font-medium text-sm tracking-widest uppercase rounded-xl flex items-center justify-center gap-3 transition-all duration-300 shadow-md focus:outline-none"
          >
            <ShoppingBag className="w-4.5 h-4.5" />
            ADD TO BAG — ${(product.price * quantity).toFixed(2)}
          </button>
        )}
      </div>

    </div>
  );
}
