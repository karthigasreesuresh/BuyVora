import React from 'react';
import Link from 'next/link';
import { query } from '@/lib/db';
import ProductDetailActions from '@/components/ProductDetailActions';
import ProductCard from '@/components/ProductCard';
import { ChevronLeft, Star, ShieldCheck, RefreshCw, HelpCircle } from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;

  // 1. Fetch main product details
  let product: any = null;
  let relatedProducts: any[] = [];

  try {
    const products = await query('SELECT * FROM products WHERE id = ?', [id]);
    if (products.length > 0) {
      product = products[0];
      
      // Fetch related products (same category, excluding current product)
      relatedProducts = await query(
        'SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4',
        [product.category, id]
      );
    }
  } catch (error) {
    console.error('Error fetching product details from DB:', error);
  }

  // Handle product not found
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="max-w-md mx-auto bg-white dark:bg-[#171715] p-10 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-md">
          <h2 className="text-2xl font-light tracking-wide text-stone-800 dark:text-stone-200 mb-3">
            Product Not Found
          </h2>
          <p className="text-sm text-stone-400 font-light mb-8">
            The masterpiece you are seeking could not be found or has been discontinued.
          </p>
          <Link
            href="/products"
            className="px-6 py-3 bg-[#c5a880] text-stone-950 hover:bg-stone-900 hover:text-white font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 inline-block"
          >
            RETURN TO STOREFRONT
          </Link>
        </div>
      </div>
    );
  }

  // Spec details mock depending on category
  const specs: Record<string, string[]> = {
    Watches: ['Case Size: 40mm', 'Strap Material: Italian Vegetable-Tanned Calf Leather', 'Glass: Double-Domed Sapphire Crystal', 'Movement: Precision Swiss Quartz', 'Water Resistance: 5 ATM (50m)'],
    Audio: ['Acoustic Driver: 40mm Custom Neodymium', 'ANC: Hybrid Active Noise Cancellation', 'Battery Life: Up to 35 hours (wireless)', 'Connectivity: Bluetooth 5.2 / 3.5mm Jack', 'Frequency Response: 20Hz - 20kHz'],
    Bags: ['Dimensions: 42cm x 30cm x 15cm', 'Volume: 18 Liters', 'Laptop Pocket: Padded pocket fits up to 16"', 'Materials: Vegetable-Tanned Full-Grain Calfskin', 'Hardware: Custom Brushed Solid Brass'],
    Eyewear: ['Frame Width: 142mm', 'Lens Width: 49mm', 'Lenses: Polarized CR-39 Lenses', 'UV Rating: 100% UVA/UVB Protection', 'Materials: Premium Bio-Acetate'],
    Default: ['Materials: Sustainably-sourced premium materials', 'Craftsmanship: Hand-assembled and finished', 'Warranty: 2-year international warranty', 'Durability: Designed for daily wear and lifelong longevity']
  };

  const productSpecs = specs[product.category] || specs.Default;

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0f0f0e] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-stone-450 hover:text-[#c5a880] uppercase transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            BACK TO STOREFRONT
          </Link>
        </div>

        {/* Product Details Columns */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start bg-white dark:bg-[#171715] p-6 sm:p-10 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 mb-20 shadow-xs">
          
          {/* Left Column: Product Image */}
          <div className="lg:col-span-6 rounded-2xl overflow-hidden aspect-square bg-stone-50 dark:bg-stone-900/35 border border-stone-100 dark:border-stone-800/40">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Right Column: Descriptions & Actions */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            
            {/* Category & Title */}
            <div>
              <span className="text-[10px] font-bold tracking-[0.25em] text-[#c5a880] uppercase mb-2 block">
                {product.category}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extralight tracking-tight text-stone-850 dark:text-stone-100 leading-tight">
                {product.name}
              </h1>
            </div>

            {/* Price & Rating Summary */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-stone-100 dark:border-stone-800/40">
              <span className="text-3xl font-bold text-stone-850 dark:text-stone-50">
                ${product.price.toFixed(2)}
              </span>

              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                </div>
                <span className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                  {product.rating.toFixed(1)} / 5.0
                </span>
                <span className="text-xs text-stone-400 font-light">
                  (Verified Customer Rating)
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Overview</h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 font-light leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Specifications List */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-450">Specifications</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {productSpecs.map((spec, i) => (
                  <li key={i} className="text-xs font-light text-stone-500 dark:text-stone-400 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c5a880]" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions Context Block */}
            <ProductDetailActions product={product} />

            {/* Guarantees Box */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-stone-100 dark:border-stone-800/40 text-[11px] text-stone-450 font-light">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#c5a880] shrink-0" />
                <span>2-Year Warranty</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#c5a880] shrink-0" />
                <span>30-Day Returns</span>
              </div>
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#c5a880] shrink-0" />
                <span>Lifetime Support</span>
              </div>
            </div>

          </div>
        </section>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <section className="space-y-8">
            <div className="text-center sm:text-left">
              <span className="text-xs font-semibold tracking-[0.2em] text-[#c5a880] uppercase mb-2 block">
                COMPLEMENTARY PIECES
              </span>
              <h2 className="text-2xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
                You May Also Appreciate
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
