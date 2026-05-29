import React from 'react';
import Link from 'next/link';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { CheckCircle2, Package, Truck, Compass, Check, ShoppingBag } from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderSuccessPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getSessionUser();

  let order: any = null;
  try {
    const orders = await query('SELECT * FROM orders WHERE id = ?', [id]);
    if (orders.length > 0) {
      const dbOrder = orders[0];
      
      // Parse JSON columns
      let items = [];
      let shippingAddress = {};
      try {
        items = JSON.parse(dbOrder.items);
      } catch (e) {}
      try {
        shippingAddress = JSON.parse(dbOrder.shipping_address);
      } catch (e) {}

      order = {
        ...dbOrder,
        items,
        shipping_address: shippingAddress
      };
    }
  } catch (error) {
    console.error('Error fetching order for success screen:', error);
  }

  // Handle case where order doesn't exist
  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="max-w-md mx-auto bg-white dark:bg-[#171715] p-10 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-md">
          <h2 className="text-2xl font-light tracking-wide text-stone-800 dark:text-stone-200 mb-3">
            Order Not Found
          </h2>
          <p className="text-sm text-stone-400 font-light mb-8">
            The order tracker you are attempting to view could not be located in our records.
          </p>
          <Link
            href="/products"
            className="px-6 py-3 bg-[#c5a880] text-stone-950 hover:bg-stone-900 hover:text-white font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 inline-block"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    );
  }

  // Double check authorization: must be user's order OR user is admin
  if (user && order.user_id !== user.id && user.role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="max-w-md mx-auto bg-white dark:bg-[#171715] p-10 rounded-3xl border border-red-500/20 shadow-md">
          <h2 className="text-2xl font-light tracking-wide text-red-650 dark:text-red-400 mb-3">
            Access Denied
          </h2>
          <p className="text-sm text-stone-450 font-light mb-8">
            You do not have permissions to view this invoice tracking page.
          </p>
          <Link
            href="/"
            className="px-6 py-3 bg-[#c5a880] text-stone-950 hover:bg-stone-900 hover:text-white font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 inline-block"
          >
            RETURN HOME
          </Link>
        </div>
      </div>
    );
  }

  // Stepper Status Config
  const statuses = ['Placed', 'Packed', 'Shipped', 'Delivered'];
  const currentStatusIndex = statuses.indexOf(order.status);

  const getStepIcon = (index: number) => {
    switch (index) {
      case 0: return <Compass className="w-5 h-5" />;
      case 1: return <Package className="w-5 h-5" />;
      case 2: return <Truck className="w-5 h-5" />;
      case 3: return <CheckCircle2 className="w-5 h-5" />;
      default: return <Compass className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0f0f0e] min-h-screen py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Success Card */}
        <div className="bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 p-6 sm:p-10 text-center mb-10 shadow-xs">
          <div className="w-16 h-16 bg-[#c5a880]/15 rounded-full flex items-center justify-center text-[#c5a880] mx-auto mb-6">
            <CheckCircle2 className="w-9 h-9 stroke-[1.5]" />
          </div>
          <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-50 mb-3">
            Thank you for your purchase.
          </h1>
          <p className="text-sm text-stone-400 font-light max-w-sm mx-auto mb-4">
            Your order is confirmed and is being packaged for delivery. Below is your unique tracking code.
          </p>
          <span className="font-mono text-sm font-semibold text-[#c5a880] bg-[#c5a880]/10 px-4 py-2 rounded-xl border border-[#c5a880]/20 inline-block">
            {order.id}
          </span>
        </div>

        {/* Order Status Stepper */}
        <div className="bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 p-8 mb-10 shadow-xs">
          <h3 className="text-xs font-semibold tracking-wider text-stone-850 dark:text-stone-200 uppercase mb-8 border-b border-stone-100 dark:border-stone-800/40 pb-4">
            Live Shipment Tracking
          </h3>

          <div className="relative">
            {/* Stepper Progress Bar */}
            <div className="absolute top-5 left-8 right-8 h-0.5 bg-stone-200 dark:bg-stone-800 -z-0">
              <div
                className="h-full bg-[#c5a880] transition-all duration-1000"
                style={{ width: `${(currentStatusIndex / (statuses.length - 1)) * 100}%` }}
              ></div>
            </div>

            {/* Stepper Steps */}
            <div className="relative z-10 flex justify-between">
              {statuses.map((status, index) => {
                const isCompleted = index < currentStatusIndex;
                const isActive = index === currentStatusIndex;
                
                return (
                  <div key={status} className="flex flex-col items-center">
                    {/* Circle Indicator */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 ${
                        isCompleted
                          ? 'bg-[#c5a880] border-[#c5a880] text-stone-950'
                          : isActive
                          ? 'bg-white dark:bg-stone-900 border-[#c5a880] text-[#c5a880] shadow-md shadow-[#c5a880]/15'
                          : 'bg-stone-150 dark:bg-stone-850 border-stone-200 dark:border-stone-800 text-stone-400'
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5" /> : getStepIcon(index)}
                    </div>
                    {/* Text Label */}
                    <span
                      className={`text-xs mt-3 tracking-wide font-medium ${
                        isActive
                          ? 'text-[#c5a880] font-semibold'
                          : isCompleted || index <= currentStatusIndex
                          ? 'text-stone-800 dark:text-stone-200'
                          : 'text-stone-400'
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Invoice Summary details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mb-10">
          
          {/* Invoice item details */}
          <div className="bg-white dark:bg-[#171715] p-6 sm:p-8 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs space-y-6">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#c5a880] border-b border-stone-100 dark:border-stone-800/40 pb-3">
              Order Details
            </h4>
            <div className="divide-y divide-stone-100 dark:divide-stone-800/40 max-h-80 overflow-y-auto pr-2">
              {order.items.map((item: any) => (
                <div key={item.id} className="py-3.5 flex gap-4 items-center">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-800 shrink-0"
                  />
                  <div className="flex-grow min-w-0">
                    <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 truncate">{item.name}</p>
                    <p className="text-[10px] text-stone-450 font-light">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                  </div>
                  <span className="text-xs font-bold text-stone-800 dark:text-stone-200 shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations List */}
            <div className="space-y-2.5 text-xs font-light pt-4 border-t border-stone-100 dark:border-stone-800/40">
              <div className="flex justify-between">
                <span className="text-stone-450">Subtotal</span>
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  ${(order.total / 1.08 - (order.total / 1.08 >= 150 ? 0 : 15)).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-450">Shipping</span>
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  {order.payment_method === 'COD' ? 'Pending COD Delivery' : 'Complimentary'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-450">Total Paid Bill</span>
                <span className="text-sm font-bold text-[#c5a880]">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery & Billing Address */}
          <div className="bg-white dark:bg-[#171715] p-6 sm:p-8 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs space-y-6 h-full">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#c5a880] border-b border-stone-100 dark:border-stone-800/40 pb-3">
              Shipment Address
            </h4>
            
            <div className="space-y-4 text-sm font-light text-stone-700 dark:text-stone-300">
              <div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase">Customer Name</p>
                <p className="font-medium text-stone-800 dark:text-stone-200 mt-0.5">{order.shipping_address.name}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase">Email Address</p>
                <p className="font-medium text-stone-800 dark:text-stone-200 mt-0.5">{order.shipping_address.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase">Street Address</p>
                <p className="font-medium text-stone-800 dark:text-stone-200 mt-0.5 leading-relaxed">
                  {order.shipping_address.address}, <br />
                  {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}, <br />
                  {order.shipping_address.country}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase">Payment Method</p>
                <p className="font-semibold text-[#c5a880] mt-0.5 uppercase tracking-wide">
                  {order.payment_method === 'COD' ? 'Cash on Delivery' : 'Mock Card Payment'}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Action button triggers */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/orders"
            className="w-full sm:w-auto px-8 py-3.5 bg-stone-900 dark:bg-stone-200 hover:bg-[#c5a880] dark:hover:bg-[#c5a880] hover:text-white dark:hover:text-stone-950 text-white dark:text-stone-950 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 text-center"
          >
            VIEW PURCHASE HISTORY
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto px-8 py-3.5 border border-stone-200 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-500 dark:text-stone-400 font-semibold text-xs tracking-wider uppercase rounded-xl transition-all duration-300 text-center"
          >
            CONTINUE SHOPPING
          </Link>
        </div>

      </div>
    </div>
  );
}
