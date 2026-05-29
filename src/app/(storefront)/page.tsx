import React from 'react';
import Link from 'next/link';
import { query } from '@/lib/db';
import ProductCard from '@/components/ProductCard';
import { ArrowRight, Compass, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default async function HomePage() {
  // Query featured products (top 4 rated items)
  let featuredProducts = [];
  try {
    featuredProducts = await query(
      'SELECT * FROM products ORDER BY rating DESC LIMIT 4'
    );
  } catch (error) {
    console.error('Error fetching featured products:', error);
  }

  const categories = [
    {
      name: 'Watches',
      description: 'Elegant precision chronographs',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      link: '/products?category=Watches'
    },
    {
      name: 'Audio',
      description: 'Immersive sound acoustics',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
      link: '/products?category=Audio'
    },
    {
      name: 'Bags',
      description: 'Premium calfskin and travel cases',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
      link: '/products?category=Bags'
    },
    {
      name: 'Eyewear',
      description: 'Handcrafted acetate sunglasses',
      image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80',
      link: '/products?category=Eyewear'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* Premium Hero Section */}
      <section className="relative min-h-[85vh] flex items-center bg-[#171715] overflow-hidden">
        {/* Background Subtle Pattern & Image Overlay */}
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-luminosity">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&auto=format&fit=crop&q=80"
            alt="Luxury storefront interior"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-radial-at-t from-[#1c1917]/50 via-[#0f0f0e]/95 to-[#0f0f0e] z-0"></div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-white flex flex-col justify-center">
          <span className="text-xs font-semibold tracking-[0.4em] text-[#c5a880] uppercase mb-4 sm:mb-6 block animate-fade-in">
            ESTABLISHED 2026
          </span>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extralight tracking-tight leading-none mb-6 sm:mb-8 max-w-4xl animate-fade-in">
            A New Definition of <span className="font-medium text-[#c5a880] italic">Contemporary</span> Luxury.
          </h1>
          <p className="text-base sm:text-lg text-stone-300 max-w-xl font-light leading-relaxed mb-8 sm:mb-12 animate-fade-in">
            Exquisite designs, premium essentials, and luxury lifestyle pieces crafted with uncompromising standards for the modern individual.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 animate-fade-in">
            <Link
              href="/products"
              className="px-8 py-4 bg-[#c5a880] text-stone-950 font-medium text-sm tracking-widest uppercase rounded-lg hover:bg-white hover:text-stone-950 transition-all duration-300 text-center shadow-lg hover:shadow-xl shadow-[#c5a880]/10"
            >
              EXPLORE COLLECTION
            </Link>
            <Link
              href="/products?sortBy=rating-desc"
              className="px-8 py-4 bg-transparent border border-white/20 text-white font-medium text-sm tracking-widest uppercase rounded-lg hover:bg-white/10 hover:border-white transition-all duration-300 text-center"
            >
              BEST SELLERS
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-10 border-b border-stone-200/50 dark:border-stone-850/50 bg-[#faf9f6] dark:bg-[#0c0c0b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#c5a880]/10 rounded-xl text-[#c5a880]">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-800 dark:text-stone-200">Complimentary Delivery</h4>
                <p className="text-[11px] text-stone-550 dark:text-stone-450 mt-0.5">On orders above $150</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#c5a880]/10 rounded-xl text-[#c5a880]">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-800 dark:text-stone-200">Curated Design</h4>
                <p className="text-[11px] text-stone-550 dark:text-stone-450 mt-0.5">Exclusive capsule releases</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#c5a880]/10 rounded-xl text-[#c5a880]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-800 dark:text-stone-200">Secure Purchase</h4>
                <p className="text-[11px] text-stone-550 dark:text-stone-450 mt-0.5">Guaranteed payment security</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#c5a880]/10 rounded-xl text-[#c5a880]">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-800 dark:text-stone-200">Easy Returns</h4>
                <p className="text-[11px] text-stone-550 dark:text-stone-450 mt-0.5">30-day hassle-free returns</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop By Category */}
      <section className="py-20 sm:py-28 bg-[#faf9f6] dark:bg-[#0f0f0e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
            <span className="text-xs font-semibold tracking-[0.25em] text-[#c5a880] uppercase mb-3 block">
              CURATED SELECTIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
              Shop by Category
            </h2>
            <div className="w-12 h-0.5 bg-[#c5a880] mx-auto mt-4"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {categories.map((cat, index) => (
              <Link
                key={index}
                href={cat.link}
                className="group relative h-80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-stone-200/40 dark:border-stone-850/40 block"
              >
                {/* Background Image */}
                <div className="absolute inset-0 bg-stone-900">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover object-center opacity-70 group-hover:opacity-60 transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent"></div>

                {/* Info Text */}
                <div className="absolute bottom-0 inset-x-0 p-6 flex flex-col justify-end text-white z-10">
                  <h3 className="text-xl font-medium tracking-wider mb-1 group-hover:text-[#c5a880] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-stone-300 font-light mb-3 truncate">
                    {cat.description}
                  </p>
                  <span className="text-[10px] font-bold tracking-widest text-[#c5a880] uppercase flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    DISCOVER <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 sm:py-28 border-t border-stone-200/50 dark:border-stone-850/50 bg-[#faf9f6] dark:bg-[#0c0c0b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-end mb-12 sm:mb-16">
            <div>
              <span className="text-xs font-semibold tracking-[0.25em] text-[#c5a880] uppercase mb-3 block">
                EXQUISITE CRAFTSMANSHIP
              </span>
              <h2 className="text-3xl sm:text-4xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
                Featured Masterpieces
              </h2>
            </div>
            <Link
              href="/products"
              className="group text-sm font-semibold tracking-wider text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] dark:hover:text-[#c5a880] flex items-center gap-1.5 transition-colors mt-4 sm:mt-0"
            >
              VIEW ALL PRODUCTS
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-stone-400 font-light">Loading premium catalog...</p>
            </div>
          )}

        </div>
      </section>

      {/* Editorial Branding Section */}
      <section className="py-24 sm:py-32 bg-[#171715] text-white overflow-hidden border-t border-stone-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 sm:gap-16 items-center">
            
            <div className="lg:col-span-5 space-y-6 sm:space-y-8">
              <span className="text-xs font-semibold tracking-[0.3em] text-[#c5a880] uppercase block">
                OUR PHILOSOPHY
              </span>
              <h2 className="text-3xl sm:text-5xl font-extralight tracking-tight leading-tight">
                Designed to endure, <br />
                <span className="italic font-medium text-[#c5a880]">crafted to inspire.</span>
              </h2>
              <p className="text-stone-400 font-light leading-relaxed text-sm sm:text-base">
                At BuyVora, we reject fleeting trends. We focus on creating timeless essentials that blend clean aesthetics with premium durability. Every material is sustainably sourced and hand-selected to build enduring value.
              </p>
              <div className="pt-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 pb-1 border-b border-[#c5a880] text-sm font-semibold tracking-wider text-[#c5a880] hover:text-white hover:border-white transition-colors uppercase"
                >
                  Learn About Our Materials <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-12 gap-4">
              <div className="col-span-8 overflow-hidden rounded-2xl aspect-video sm:aspect-square bg-stone-900 shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80"
                  alt="Craftsmanship details"
                  className="w-full h-full object-cover filter brightness-90 hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="col-span-4 overflow-hidden rounded-2xl aspect-video sm:aspect-[3/4] bg-stone-900 shadow-xl self-end">
                <img
                  src="https://images.unsplash.com/photo-1627124765135-5627e5127983?w=600&auto=format&fit=crop&q=80"
                  alt="High quality materials"
                  className="w-full h-full object-cover filter brightness-90 hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
