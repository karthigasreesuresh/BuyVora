'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { LayoutDashboard, Lock, Mail, Loader2, ArrowRight } from 'lucide-react';

function LoginContent() {
  const { login, user, showToast } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const redirect = searchParams.get('redirect') || '/';
      router.push(user.role === 'admin' && redirect === '/' ? '/admin/dashboard' : redirect);
    }
  }, [user, router, searchParams]);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Read error parameter if routed here from middleware guard
  useEffect(() => {
    const errorParam = searchParams.get('error');
    if (errorParam === 'unauthorized') {
      showToast('Admin authorization is required to access that dashboard.', 'error');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password.', 'error');
      return;
    }

    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);

    if (!res.success) {
      showToast(res.error || 'Invalid credentials.', 'error');
    }
  };

  const handleDemoLogin = async (type: 'admin' | 'user') => {
    setSubmitting(true);
    const demoEmail = type === 'admin' ? 'admin@buyvora.com' : 'user@buyvora.com';
    const demoPass = type === 'admin' ? 'admin123' : 'user123';
    
    setEmail(demoEmail);
    setPassword(demoPass);

    const res = await login(demoEmail, demoPass);
    setSubmitting(false);

    if (!res.success) {
      showToast(res.error || 'Demo login failed.', 'error');
    }
  };

  return (
    <div className="w-full max-w-md space-y-8 p-8 sm:p-10 bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xl">
      {/* Brand logo & title */}
      <div className="text-center">
        <Link href="/" className="text-2xl font-bold tracking-[0.25em] text-[#1c1917] dark:text-[#f5f5f4] hover:text-[#c5a880] transition-colors inline-block mb-3">
          BUYVORA
        </Link>
        <h2 className="text-xl font-light tracking-wide text-stone-800 dark:text-stone-200">
          Sign In to Your Account
        </h2>
      </div>

      {/* Main Login Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Email field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase text-stone-450 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="name@example.com"
            className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880] transition-all"
          />
        </div>

        {/* Password field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase text-stone-450 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880] transition-all"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-6 bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#c5a880]" />
              AUTHENTICATING...
            </>
          ) : (
            <>
              SIGN IN
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Redirect Register */}
      <div className="text-center text-xs text-stone-400 font-light border-b border-stone-100 dark:border-stone-800/40 pb-6">
        Don't have an account?{' '}
        <Link href="/register" className="font-semibold text-[#c5a880] hover:underline">
          Create account
        </Link>
      </div>

      {/* Demo Credentials Box */}
      <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-850 space-y-4">
        <span className="text-[10px] font-semibold text-[#c5a880] tracking-widest uppercase flex items-center gap-1.5">
          <LayoutDashboard className="w-3.5 h-3.5" />
          DEMO Sandbox Accounts
        </span>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => handleDemoLogin('user')}
            className="w-full py-2.5 px-4 bg-white dark:bg-stone-950 hover:border-[#c5a880] border border-stone-200 dark:border-stone-800 rounded-xl text-xs font-semibold text-stone-700 dark:text-stone-300 transition-all focus:outline-none"
          >
            User: John Doe
          </button>
          <button
            type="button"
            onClick={() => handleDemoLogin('admin')}
            className="w-full py-2.5 px-4 bg-white dark:bg-stone-950 hover:border-[#c5a880] border border-stone-200 dark:border-stone-800 rounded-xl text-xs font-semibold text-[#c5a880] transition-all focus:outline-none"
          >
            Admin: Vora Manager
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] dark:bg-[#0c0c0b] flex flex-col justify-center items-center px-4 py-12">
      <Suspense fallback={
        <div className="text-stone-400 text-sm font-light">Loading authentication details...</div>
      }>
        <LoginContent />
      </Suspense>
    </main>
  );
}
