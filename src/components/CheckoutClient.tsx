'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { CreditCard, Truck, ClipboardList, ShieldAlert, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutClient() {
  const { cart, cartTotal, clearCart, showToast, user } = useApp();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0 && !submitting) {
      router.push('/cart');
    }
  }, [cart, router]);

  // Form States
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'United States'
  });

  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'CARD'>('COD');
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: ''
  });

  // Sync user details if they load late
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name,
        email: prev.email || user.email
      }));
    }
  }, [user]);

  // Calculate fees
  const shippingThreshold = 150;
  const shippingFee = cartTotal >= shippingThreshold ? 0 : 15;
  const taxRate = 0.08;
  const taxFee = cartTotal * taxRate;
  const grandTotal = cartTotal + shippingFee + taxFee;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardData({ ...cardData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Basic validation
    if (!formData.name || !formData.email || !formData.address || !formData.city || !formData.state || !formData.zip) {
      showToast('Please fill in all shipping details.', 'error');
      return;
    }

    if (paymentMethod === 'CARD') {
      if (!cardData.number || !cardData.expiry || !cardData.cvv) {
        showToast('Please enter mock card credentials.', 'error');
        return;
      }
      if (cardData.number.replace(/\s/g, '').length < 16) {
        showToast('Invalid card number. Must be 16 digits.', 'error');
        return;
      }
    }

    setSubmitting(true);

    try {
      // 2. Submit order payload to backend API
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          total: grandTotal,
          shippingAddress: formData,
          paymentMethod: paymentMethod
        })
      });

      const data = await res.json();

      if (res.ok && data.order) {
        // 3. Clear cart and redirect to order success page
        clearCart();
        showToast('Order placed successfully!', 'success');
        router.push(`/order-success/${data.order.id}`);
      } else {
        showToast(data.error || 'Failed to place order. Please check stock.', 'error');
      }
    } catch (e) {
      showToast('Connection error. Failed to place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <p className="text-stone-400 font-light">Redirecting to shopping bag...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      
      {/* Left Column: Shipping & Payment Forms */}
      <div className="lg:col-span-8 space-y-8">
        
        {/* Section 1: Shipping Address */}
        <div className="bg-white dark:bg-[#171715] p-6 sm:p-8 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 space-y-6">
          <h3 className="text-sm font-semibold tracking-wider text-stone-850 dark:text-stone-200 uppercase flex items-center gap-2 border-b border-stone-100 dark:border-stone-800/40 pb-4">
            <Truck className="w-4 h-4 text-[#c5a880]" />
            1. Shipping Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold uppercase text-stone-450">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Enter your full name"
                className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold uppercase text-stone-450">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="Enter your email"
                className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
            </div>

            <div className="space-y-2 col-span-2">
              <label className="text-xs font-semibold uppercase text-stone-450">Street Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                placeholder="Street name, house/apartment number"
                className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold uppercase text-stone-450">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                required
                placeholder="City"
                className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold uppercase text-stone-450">State / Province</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                required
                placeholder="State"
                className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold uppercase text-stone-450">Postal / ZIP Code</label>
              <input
                type="text"
                name="zip"
                value={formData.zip}
                onChange={handleInputChange}
                required
                placeholder="Zip code"
                className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              />
            </div>

            <div className="space-y-2 col-span-2 sm:col-span-1">
              <label className="text-xs font-semibold uppercase text-stone-450">Country</label>
              <select
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
              >
                <option value="United States">United States</option>
                <option value="Canada">Canada</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Germany">Germany</option>
                <option value="France">France</option>
                <option value="Japan">Japan</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Payment Method */}
        <div className="bg-white dark:bg-[#171715] p-6 sm:p-8 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 space-y-6">
          <h3 className="text-sm font-semibold tracking-wider text-stone-850 dark:text-stone-200 uppercase flex items-center gap-2 border-b border-stone-100 dark:border-stone-800/40 pb-4">
            <CreditCard className="w-4 h-4 text-[#c5a880]" />
            2. Method of Payment
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* COD Option */}
            <button
              type="button"
              onClick={() => setPaymentMethod('COD')}
              className={`p-5 rounded-2xl border text-left flex flex-col justify-between h-32 transition-all ${
                paymentMethod === 'COD'
                  ? 'border-[#c5a880] bg-[#c5a880]/5 text-[#c5a880]'
                  : 'border-stone-200/50 dark:border-stone-855 hover:bg-stone-55 dark:hover:bg-stone-900 text-stone-700 dark:text-stone-300'
              }`}
            >
              <span className="text-sm font-semibold tracking-wide uppercase">Cash on Delivery</span>
              <p className="text-xs text-stone-500 font-light mt-2 leading-relaxed">
                Pay in cash when your luxury parcel arrives at your shipping destination.
              </p>
            </button>

            {/* Card Option */}
            <button
              type="button"
              onClick={() => setPaymentMethod('CARD')}
              className={`p-5 rounded-2xl border text-left flex flex-col justify-between h-32 transition-all ${
                paymentMethod === 'CARD'
                  ? 'border-[#c5a880] bg-[#c5a880]/5 text-[#c5a880]'
                  : 'border-stone-200/50 dark:border-stone-855 hover:bg-stone-55 dark:hover:bg-stone-900 text-stone-700 dark:text-stone-300'
              }`}
            >
              <span className="text-sm font-semibold tracking-wide uppercase">Mock Card Payment</span>
              <p className="text-xs text-stone-500 font-light mt-2 leading-relaxed">
                Instantly approve transaction using our secure mocked card sandbox.
              </p>
            </button>
          </div>

          {/* Card Inputs Sandbox */}
          {paymentMethod === 'CARD' && (
            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-850 space-y-4 animate-fade-in">
              <span className="text-[10px] font-semibold text-[#c5a880] tracking-widest uppercase flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5" />
                CARD SANDBOX (Use any values)
              </span>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-stone-400">Card Number</label>
                  <input
                    type="text"
                    name="number"
                    maxLength={19}
                    value={cardData.number}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                      setCardData({ ...cardData, number: val });
                    }}
                    placeholder="4111 2222 3333 4444"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-stone-200/50 dark:border-stone-800 rounded-lg text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-stone-450">Expiry Date</label>
                  <input
                    type="text"
                    name="expiry"
                    maxLength={5}
                    value={cardData.expiry}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      if (val.length > 2) {
                        val = `${val.slice(0,2)}/${val.slice(2,4)}`;
                      }
                      setCardData({ ...cardData, expiry: val });
                    }}
                    placeholder="MM/YY"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-stone-200/50 dark:border-stone-800 rounded-lg text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold uppercase text-stone-450">CVV / Code</label>
                  <input
                    type="password"
                    name="cvv"
                    maxLength={3}
                    value={cardData.cvv}
                    onChange={handleCardChange}
                    placeholder="•••"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-stone-200/50 dark:border-stone-800 rounded-lg text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Checkout Summary Sidebar */}
      <div className="lg:col-span-4 bg-white dark:bg-[#171715] p-6 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs space-y-6">
        <h3 className="text-sm font-semibold tracking-wider text-stone-800 dark:text-stone-200 uppercase mb-4 pb-4 border-b border-stone-100 dark:border-stone-800/40">
          Your Order Summary
        </h3>

        {/* Cart Items Summary */}
        <div className="max-h-60 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800/40 pr-2">
          {cart.map((item) => (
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
        <div className="space-y-3.5 text-xs font-light py-4 border-t border-stone-100 dark:border-stone-800/40">
          <div className="flex justify-between">
            <span className="text-stone-550">Subtotal</span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">${cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-555">Shipping</span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">
              {shippingFee === 0 ? 'Complimentary' : `$${shippingFee.toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-555">Tax (8% VAT)</span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">${taxFee.toFixed(2)}</span>
          </div>
        </div>

        {/* Grand Total Row */}
        <div className="flex justify-between items-baseline py-4 border-t border-stone-100 dark:border-stone-800/40">
          <span className="text-xs font-semibold text-stone-850 dark:text-stone-200">Total Bill</span>
          <span className="text-xl font-bold text-stone-900 dark:text-white">
            ${grandTotal.toFixed(2)}
          </span>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 px-6 bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#c5a880]" />
              PROCESSING ORDER...
            </>
          ) : (
            <>
              PLACE ORDER — ${grandTotal.toFixed(2)}
            </>
          )}
        </button>

        {/* Security Guarantee */}
        <div className="flex gap-2 p-3 bg-stone-50 dark:bg-stone-900 rounded-xl border border-stone-100 dark:border-stone-850 text-[10px] text-stone-400 font-light">
          <ShieldAlert className="w-4 h-4 text-[#c5a880] shrink-0" />
          <span>Sandbox mode active. All checkout and payment operations are fully simulated.</span>
        </div>

      </div>

    </form>
  );
}
