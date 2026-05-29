'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { ShoppingBag, User, LogOut, LayoutDashboard, Menu, X, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const { user, cartCount, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200/50 dark:border-stone-800/50 bg-[#faf9f6]/85 dark:bg-[#0f0f0e]/85 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="text-xl sm:text-2xl font-semibold tracking-[0.2em] text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] transition-colors">
              BUYVORA
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex space-x-8 items-center">
            <Link href="/" className="text-sm font-medium tracking-widest text-[#1c1917]/85 dark:text-[#f5f5f4]/85 hover:text-[#c5a880] dark:hover:text-[#c5a880] transition-colors">
              HOME
            </Link>
            <Link href="/products" className="text-sm font-medium tracking-widest text-[#1c1917]/85 dark:text-[#f5f5f4]/85 hover:text-[#c5a880] dark:hover:text-[#c5a880] transition-colors">
              PRODUCTS
            </Link>
            {user && (
              <Link href="/orders" className="text-sm font-medium tracking-widest text-[#1c1917]/85 dark:text-[#f5f5f4]/85 hover:text-[#c5a880] dark:hover:text-[#c5a880] transition-colors">
                MY ORDERS
              </Link>
            )}
          </nav>

          {/* Action Icons */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Cart Icon */}
            <Link href="/cart" className="relative p-2 text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] dark:hover:text-[#c5a880] transition-colors">
              <ShoppingBag className="w-5.5 h-5.5 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#c5a880] text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-1.5 p-1 text-sm font-medium text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] transition-colors focus:outline-none"
                >
                  <div className="w-7 h-7 rounded-full bg-[#c5a880]/15 flex items-center justify-center text-[#c5a880] font-semibold text-xs border border-[#c5a880]/20">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="w-4 h-4 opacity-50" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-52 rounded-xl shadow-2xl bg-white dark:bg-[#171715] border border-stone-200/50 dark:border-stone-800/50 py-1.5 focus:outline-none animate-fade-in z-50">
                    <div className="px-4 py-2 border-b border-stone-100 dark:border-stone-800/50">
                      <p className="text-xs text-stone-400">Signed in as</p>
                      <p className="text-sm font-semibold truncate text-[#1c1917] dark:text-[#f5f5f4]">{user.email}</p>
                    </div>
                    {user.role === 'admin' && (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/40"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/40"
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </Link>
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-stone-50 dark:hover:bg-stone-800/40 border-t border-stone-100 dark:border-stone-800/50 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium tracking-wider bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white rounded-lg transition-all duration-300">
                SIGN IN
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center space-x-4 md:hidden">
            {/* Cart Icon Mobile */}
            <Link href="/cart" className="relative p-2 text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880]">
              <ShoppingBag className="w-5.5 h-5.5 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#c5a880] text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200/50 dark:border-stone-800/50 bg-[#faf9f6] dark:bg-[#0f0f0e] px-4 pt-2 pb-6 space-y-3 shadow-xl">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-base font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/35"
          >
            HOME
          </Link>
          <Link
            href="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-base font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/35"
          >
            PRODUCTS
          </Link>
          {user && (
            <Link
              href="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/35"
            >
              MY ORDERS
            </Link>
          )}

          <div className="pt-4 border-t border-stone-200 dark:border-stone-800/70">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-2">
                  <p className="text-xs text-stone-400">Account</p>
                  <p className="text-base font-semibold text-stone-800 dark:text-stone-200 truncate">{user.name}</p>
                  <p className="text-xs text-stone-500 truncate">{user.email}</p>
                </div>
                {user.role === 'admin' && (
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-base font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/35"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/35"
                >
                  My Profile
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left block px-3 py-2 rounded-lg text-base font-medium text-red-600 dark:text-red-400 hover:bg-stone-100 dark:hover:bg-stone-800/35"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center w-full px-4 py-3 bg-[#1c1917] text-white dark:bg-[#f5f5f4] dark:text-[#1c1917] font-medium tracking-wider rounded-lg text-sm"
              >
                SIGN IN
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
