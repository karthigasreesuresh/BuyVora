import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#171715] text-[#faf9f6] border-t border-stone-800/40 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold tracking-[0.2em]">BUYVORA</h3>
            <p className="text-sm text-stone-400 leading-relaxed font-light">
              Crafting contemporary luxury pieces with uncompromising standards. Elevating daily essentials since 2026.
            </p>
          </div>

          {/* Shop Categories */}
          <div>
            <h4 className="text-sm font-semibold tracking-widest text-[#c5a880] uppercase mb-4">Shop</h4>
            <ul className="space-y-2.5 text-sm text-stone-400 font-light">
              <li>
                <Link href="/products?category=Watches" className="hover:text-white transition-colors">Watches</Link>
              </li>
              <li>
                <Link href="/products?category=Audio" className="hover:text-white transition-colors">Audio</Link>
              </li>
              <li>
                <Link href="/products?category=Bags" className="hover:text-white transition-colors">Bags & Suitcases</Link>
              </li>
              <li>
                <Link href="/products?category=Eyewear" className="hover:text-white transition-colors">Eyewear</Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-sm font-semibold tracking-widest text-[#c5a880] uppercase mb-4">Support</h4>
            <ul className="space-y-2.5 text-sm text-stone-400 font-light">
              <li>
                <Link href="/orders" className="hover:text-white transition-colors">Track Orders</Link>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer transition-colors">Shipping & Returns</span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer transition-colors">Store Locator</span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer transition-colors">Contact Support</span>
              </li>
            </ul>
          </div>

          {/* Newsletter subscription */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold tracking-widest text-[#c5a880] uppercase mb-4">Newsletter</h4>
            <p className="text-sm text-stone-400 font-light">
              Subscribe to receive updates on exclusive releases and seasonal collections.
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-2 bg-stone-900 border border-stone-800 rounded-l-lg text-sm text-white placeholder-stone-500 focus:outline-none focus:border-[#c5a880]"
              />
              <button
                type="button"
                className="px-4 py-2 bg-[#c5a880] text-stone-950 font-medium text-xs tracking-wider uppercase rounded-r-lg hover:bg-white hover:text-stone-950 transition-colors"
              >
                Join
              </button>
            </div>
          </div>

        </div>

        {/* copyright */}
        <div className="border-t border-stone-850 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-stone-500 font-light space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} BUYVORA. All rights reserved.</p>
          <div className="flex space-x-6">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-white cursor-pointer transition-colors">Sitemap</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
