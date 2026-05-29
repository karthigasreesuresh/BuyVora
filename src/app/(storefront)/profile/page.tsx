'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { LogOut, User, Mail, Calendar, ShieldCheck, ShoppingBag, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, logout, loading } = useApp();
  const [stats, setStats] = useState({ orderCount: 0, totalSpend: 0 });
  const [fetchingStats, setFetchingStats] = useState(true);

  // Fetch user order statistics on mount
  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user) return;
      try {
        const res = await fetch('/api/orders');
        const data = await res.json();
        if (res.ok && data.orders) {
          const count = data.orders.length;
          const spend = data.orders.reduce((sum: number, o: any) => sum + o.total, 0);
          setStats({ orderCount: count, totalSpend: spend });
        }
      } catch (e) {
        console.error('Error fetching user stats:', e);
      } finally {
        setFetchingStats(false);
      }
    };

    fetchUserStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[60vh]">
        <p className="text-stone-400 font-light">Loading profile details...</p>
      </div>
    );
  }

  if (!user) return null; // Let middleware redirect

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0f0f0e] min-h-screen py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
            Account Profile
          </h1>
          <p className="text-sm text-stone-500 font-light mt-2">
            View and manage your contemporary luxury account space.
          </p>
        </div>

        {/* Profile Details Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Avatar & Basic Details Card */}
          <div className="md:col-span-1 bg-white dark:bg-[#171715] p-6 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 text-center space-y-6 shadow-xs">
            <div className="w-20 h-20 rounded-full bg-[#c5a880]/15 flex items-center justify-center text-[#c5a880] font-bold text-2xl border border-[#c5a880]/20 mx-auto">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-stone-850 dark:text-stone-100 leading-tight">
                {user.name}
              </h2>
              <span className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-md border mt-2 inline-block ${
                user.role === 'admin' 
                  ? 'bg-amber-50 dark:bg-amber-950/20 text-[#c5a880] border-[#c5a880]/40' 
                  : 'bg-stone-55 dark:bg-stone-850 text-stone-500 border-stone-200 dark:border-stone-800'
              }`}>
                {user.role} Member
              </span>
            </div>

            <div className="pt-4 border-t border-stone-100 dark:border-stone-800/40 space-y-3">
              {user.role === 'admin' && (
                <Link
                  href="/admin/dashboard"
                  className="w-full py-2.5 px-4 bg-[#c5a880] text-stone-950 font-semibold text-xs tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-stone-900 hover:text-white"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Admin Panel
                </Link>
              )}
              <button
                onClick={logout}
                className="w-full py-2.5 px-4 bg-transparent border border-red-500/20 text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 font-semibold text-xs tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Right Column: Member Details & Statistics Cards */}
          <div className="md:col-span-2 space-y-8">
            
            {/* Account Details Box */}
            <div className="bg-white dark:bg-[#171715] p-6 sm:p-8 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs space-y-6">
              <h3 className="text-xs font-semibold tracking-wider text-stone-800 dark:text-stone-200 uppercase border-b border-stone-100 dark:border-stone-800/40 pb-4">
                Personal Information
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Full Name</span>
                  <div className="flex items-center gap-2 text-sm text-stone-800 dark:text-stone-200 mt-1 font-medium">
                    <User className="w-4 h-4 text-stone-400" />
                    {user.name}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Email Address</span>
                  <div className="flex items-center gap-2 text-sm text-stone-800 dark:text-stone-200 mt-1 font-medium">
                    <Mail className="w-4 h-4 text-stone-400" />
                    {user.email}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Member Privilege</span>
                  <div className="flex items-center gap-2 text-sm text-stone-800 dark:text-stone-200 mt-1 font-medium">
                    <ShieldCheck className="w-4 h-4 text-stone-400" />
                    {user.role === 'admin' ? 'Unlimited Administrative Controls' : 'Standard Purchase Privileges'}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Default Currency</span>
                  <div className="flex items-center gap-2 text-sm text-[#c5a880] mt-1 font-semibold tracking-wide">
                    USD ($)
                  </div>
                </div>
              </div>
            </div>

            {/* Account Statistics Grid */}
            <div className="grid grid-cols-2 gap-6">
              
              {/* Box 1: Order Count */}
              <div className="bg-white dark:bg-[#171715] p-6 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs flex items-center gap-4">
                <div className="p-3 bg-[#c5a880]/10 rounded-2xl text-[#c5a880] shrink-0">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Orders Placed</span>
                  <span className="text-xl font-bold text-stone-800 dark:text-stone-100 mt-0.5 block">
                    {fetchingStats ? '...' : stats.orderCount}
                  </span>
                </div>
              </div>

              {/* Box 2: Total Spent */}
              <div className="bg-white dark:bg-[#171715] p-6 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs flex items-center gap-4">
                <div className="p-3 bg-[#c5a880]/10 rounded-2xl text-[#c5a880] shrink-0">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">Total Spend</span>
                  <span className="text-xl font-bold text-stone-800 dark:text-stone-100 mt-0.5 block">
                    {fetchingStats ? '...' : `$${stats.totalSpend.toFixed(2)}`}
                  </span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
