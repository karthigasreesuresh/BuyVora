'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart, cartTotal, cartCount } = useApp();

  // Pricing math
  const shippingThreshold = 150;
  const shippingFee = cartTotal >= shippingThreshold || cartTotal === 0 ? 0 : 15;
  const taxRate = 0.08; // 8% VAT
  const taxFee = cartTotal * taxRate;
  const grandTotal = cartTotal + shippingFee + taxFee;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center flex-grow flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white dark:bg-[#171715] p-10 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-md">
          <div className="w-16 h-16 bg-[#c5a880]/15 rounded-full flex items-center justify-center text-[#c5a880] mx-auto mb-6">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-light tracking-wide text-stone-800 dark:text-stone-200 mb-3">
            Your Bag is Empty
          </h2>
          <p className="text-sm text-stone-400 font-light mb-8 max-w-xs mx-auto">
            You haven't added any luxury pieces to your cart yet. Explore our selections to find your next essential.
          </p>
          <Link
            href="/products"
            className="px-8 py-4 bg-[#c5a880] text-stone-950 hover:bg-stone-900 hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl transition-all duration-300 inline-block"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0f0f0e] min-h-screen py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
            Shopping Bag
          </h1>
          <p className="text-sm text-stone-500 font-light mt-2">
            You have {cartCount} {cartCount === 1 ? 'item' : 'items'} in your cart.
          </p>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Cart Items List */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 overflow-hidden shadow-xs">
              <div className="divide-y divide-stone-100 dark:divide-stone-800/40">
                {cart.map((item) => (
                  <div key={item.id} className="p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                    
                    {/* Item Image */}
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-800 shrink-0 self-center">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Item Description details */}
                    <div className="flex-grow min-w-0 space-y-1">
                      <span className="text-[10px] font-semibold text-[#c5a880] tracking-widest uppercase">
                        {item.category}
                      </span>
                      <h3 className="text-base font-semibold text-stone-800 dark:text-stone-150 truncate">
                        <Link href={`/products/${item.id}`} className="hover:text-[#c5a880]">
                          {item.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-stone-400 font-light">
                        Unit Price: ${item.price.toFixed(2)}
                      </p>
                      {item.stock <= 5 && (
                        <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                          Low Stock: only {item.stock} left
                        </p>
                      )}
                    </div>

                    {/* Quantity controls & Price */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4 self-stretch sm:self-center shrink-0">
                      
                      {/* Controls Row */}
                      <div className="flex items-center gap-4">
                        {/* Quantity Counter box */}
                        <div className="flex items-center justify-between border border-stone-200 dark:border-stone-850 rounded-lg px-2.5 py-1.5 bg-stone-50 dark:bg-stone-900 min-w-[100px]">
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity - 1)}
                            className="p-0.5 text-stone-400 hover:text-[#c5a880] transition-colors focus:outline-none"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                            className="p-0.5 text-stone-400 hover:text-[#c5a880] disabled:text-stone-300 dark:disabled:text-stone-750 transition-colors focus:outline-none"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Trash Button */}
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 text-stone-400 hover:text-red-500 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-all focus:outline-none"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Total Item Price */}
                      <span className="text-base font-bold text-stone-850 dark:text-stone-100">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>

                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* Guarantees Box */}
            <div className="flex items-center gap-3 p-4 bg-stone-50 dark:bg-[#171715]/40 rounded-2xl border border-stone-200/50 dark:border-stone-850/50 text-xs text-stone-500 dark:text-stone-400 font-light">
              <ShieldCheck className="w-5 h-5 text-[#c5a880] shrink-0" />
              <span>BuyVora secures every purchase. Returns are accepted within 30 days of shipping.</span>
            </div>
          </div>

          {/* Right Column: Order Summary Card */}
          <div className="lg:col-span-4 sticky top-28 bg-white dark:bg-[#171715] p-6 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs">
            <h3 className="text-sm font-semibold tracking-wider text-stone-800 dark:text-stone-200 uppercase mb-6 pb-4 border-b border-stone-100 dark:border-stone-800/40">
              Order Summary
            </h3>

            {/* Calculations List */}
            <div className="space-y-4 text-sm font-light mb-6">
              <div className="flex justify-between">
                <span className="text-stone-500">Subtotal</span>
                <span className="font-medium text-stone-800 dark:text-stone-200">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Shipping</span>
                <span className="font-medium text-stone-800 dark:text-stone-200">
                  {shippingFee === 0 ? 'Complimentary' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Tax (8% VAT)</span>
                <span className="font-medium text-stone-800 dark:text-stone-200">${taxFee.toFixed(2)}</span>
              </div>

              {/* Free shipping milestone */}
              {shippingFee > 0 && (
                <div className="text-[11px] text-[#c5a880] bg-[#c5a880]/5 px-3 py-2 rounded-lg border border-[#c5a880]/15">
                  Add <span className="font-semibold">${(shippingThreshold - cartTotal).toFixed(2)}</span> more to qualify for complimentary shipping.
                </div>
              )}
            </div>

            {/* Grand Total Row */}
            <div className="flex justify-between items-baseline py-4 border-t border-stone-100 dark:border-stone-800/40 mb-8">
              <span className="text-base font-semibold text-stone-800 dark:text-stone-200">Estimated Total</span>
              <span className="text-2xl font-bold text-stone-900 dark:text-white">
                ${grandTotal.toFixed(2)}
              </span>
            </div>

            {/* Check out CTA */}
            <Link
              href="/checkout"
              className="w-full py-4 px-6 bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none"
            >
              PROCEED TO CHECKOUT
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="mt-4 text-center">
              <Link
                href="/products"
                className="text-xs font-semibold tracking-wider text-stone-400 hover:text-[#c5a880] uppercase transition-colors"
              >
                CONTINUE SHOPPING
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
