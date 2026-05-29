import React from 'react';
import Link from 'next/link';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Compass, ShoppingBag, Eye, Calendar, DollarSign, Activity } from 'lucide-react';

export default async function OrdersHistoryPage() {
  const user = await getSessionUser();

  // If session doesn't exist (safety fallback; middleware should catch this)
  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h2 className="text-xl font-light text-stone-800 dark:text-stone-250 mb-3">Login Required</h2>
        <p className="text-sm text-stone-400 font-light mb-8">Please sign in to view your orders.</p>
        <Link href="/login" className="px-6 py-3 bg-[#c5a880] text-stone-950 font-semibold text-xs tracking-wider uppercase rounded-xl">
          Sign In
        </Link>
      </div>
    );
  }

  // Fetch user orders
  let orders = [];
  try {
    const dbOrders = await query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [user.id]
    );

    // Format orders JSON columns
    orders = dbOrders.map((order) => {
      let items = [];
      try {
        items = JSON.parse(order.items);
      } catch (e) {}
      return {
        ...order,
        items
      };
    });
  } catch (error) {
    console.error('Error fetching user orders:', error);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Placed': return 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/35';
      case 'Packed': return 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/35';
      case 'Shipped': return 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border-purple-200/50 dark:border-purple-900/35';
      case 'Delivered': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/35';
      default: return 'bg-stone-50 text-stone-600 dark:bg-stone-850 dark:text-stone-400 border-stone-200 dark:border-stone-800';
    }
  };

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0f0f0e] min-h-screen py-10 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
            Purchase History
          </h1>
          <p className="text-sm text-stone-500 font-light mt-2">
            Track and manage your luxury order details.
          </p>
        </div>

        {/* Orders Stack */}
        {orders.length > 0 ? (
          <div className="space-y-8">
            {orders.map((order: any) => (
              <div
                key={order.id}
                className="bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-300"
              >
                {/* Order Header Grid */}
                <div className="p-6 bg-stone-50/50 dark:bg-stone-900/10 border-b border-stone-100 dark:border-stone-800/40 grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
                  
                  {/* Order ID */}
                  <div>
                    <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Order Code</span>
                    <span className="font-mono text-xs font-semibold text-stone-700 dark:text-stone-300 bg-stone-150 dark:bg-stone-900 px-2 py-1 rounded-lg border border-stone-200/40 dark:border-stone-800/40 inline-block mt-1">
                      {order.id}
                    </span>
                  </div>

                  {/* Date placed */}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-stone-400 hidden sm:block shrink-0" />
                    <div>
                      <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Placed On</span>
                      <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mt-1">
                        {new Date(order.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  {/* Total price */}
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-stone-400 hidden sm:block shrink-0" />
                    <div>
                      <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Amount Paid</span>
                      <span className="text-sm font-bold text-stone-800 dark:text-stone-100 block mt-0.5">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-2 justify-self-start sm:justify-self-auto">
                    <Activity className="w-4 h-4 text-stone-400 hidden sm:block shrink-0" />
                    <div>
                      <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">Status</span>
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                </div>

                {/* Items and action Row */}
                <div className="p-6 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-6">
                  
                  {/* Thumbnails Row */}
                  <div className="flex flex-wrap items-center gap-3">
                    {order.items.map((item: any, i: number) => (
                      <div key={i} className="relative group" title={`${item.name} (Qty: ${item.quantity})`}>
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 shrink-0">
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {item.quantity > 1 && (
                          <span className="absolute -top-1.5 -right-1.5 bg-[#c5a880] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-stone-900">
                            {item.quantity}
                          </span>
                        )}
                      </div>
                    ))}
                    
                    {/* Item count text label */}
                    <span className="text-xs text-stone-400 font-light ml-2">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'} purchased
                    </span>
                  </div>

                  {/* Action Link button */}
                  <Link
                    href={`/order-success/${order.id}`}
                    className="py-3 px-5 bg-stone-900 hover:bg-[#c5a880] text-white dark:bg-stone-800 dark:hover:bg-[#c5a880] font-semibold text-xs tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 transition-colors duration-300"
                  >
                    <Eye className="w-4 h-4" />
                    Track Shipment
                  </Link>

                </div>

              </div>
            ))}
          </div>
        ) : (
          /* Empty state */
          <div className="text-center py-20 bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 p-8 shadow-xs">
            <div className="w-16 h-16 bg-[#c5a880]/15 rounded-full flex items-center justify-center text-[#c5a880] mx-auto mb-6">
              <Compass className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-medium tracking-wide text-stone-800 dark:text-stone-200 mb-2">
              No Purchases Yet
            </h3>
            <p className="text-sm text-stone-400 font-light max-w-sm mx-auto mb-6">
              You have not placed any orders yet. Visit our shop and explore the premium collections.
            </p>
            <Link
              href="/products"
              className="px-6 py-3 bg-[#c5a880] hover:bg-stone-900 hover:text-white text-stone-950 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 inline-block"
            >
              SHOP NEW RELEASES
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
