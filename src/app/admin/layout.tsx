'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { LayoutDashboard, ShoppingBag, ClipboardList, Users, ArrowLeft, Menu, X, LogOut } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: ShoppingBag },
    { name: 'Orders', href: '/admin/orders', icon: ClipboardList },
    { name: 'Customers', href: '/admin/users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-[#0c0c0b] flex flex-col md:flex-row">
      
      {/* Mobile Header Bar */}
      <header className="md:hidden flex items-center justify-between h-16 px-4 bg-white dark:bg-[#171715] border-b border-stone-200/50 dark:border-stone-850/50 w-full z-30 sticky top-0">
        <span className="font-semibold tracking-[0.2em] text-[#1c1917] dark:text-[#f5f5f4] text-sm">
          BUYVORA MGMT
        </span>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] focus:outline-none"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-45 w-64 bg-white dark:bg-[#171715] border-r border-stone-200/50 dark:border-stone-850/50 flex flex-col justify-between py-6 px-4 transform transition-transform duration-300 md:translate-x-0 md:sticky md:top-0 md:h-screen ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="space-y-8">
          
          {/* Logo and Brand */}
          <div className="flex items-center justify-between px-2">
            <span className="font-bold tracking-[0.2em] text-lg text-stone-850 dark:text-stone-50">
              BUYVORA
            </span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#c5a880] bg-[#c5a880]/15 px-2 py-0.5 rounded-md border border-[#c5a880]/20">
              MGMT
            </span>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                    isActive
                      ? 'bg-[#c5a880]/15 text-[#c5a880] font-semibold border-l-2 border-[#c5a880]'
                      : 'text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-900/50 hover:text-[#c5a880]'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="space-y-4 pt-6 border-t border-stone-100 dark:border-stone-800/40 px-2">
          {/* Account profile shortcut */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#c5a880]/15 flex items-center justify-center text-[#c5a880] font-semibold text-xs border border-[#c5a880]/20 shrink-0">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 truncate">{user?.name}</p>
              <p className="text-[10px] text-stone-400 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Links actions */}
          <div className="space-y-1 pt-2">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs font-semibold tracking-wider text-stone-450 hover:text-[#c5a880] uppercase transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </Link>
            <button
              onClick={logout}
              className="w-full text-left flex items-center gap-2 text-xs font-semibold tracking-wider text-red-500 hover:text-red-650 uppercase transition-colors pt-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

      </aside>

      {/* Backdrop overlay for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-stone-950/40 backdrop-blur-xs md:hidden"
        ></div>
      )}

      {/* Main Page Area */}
      <main className="flex-grow p-6 sm:p-10 md:max-w-[calc(100vw-16rem)] min-h-[calc(100vh-4rem)] md:min-h-screen overflow-x-auto">
        {children}
      </main>

    </div>
  );
}
