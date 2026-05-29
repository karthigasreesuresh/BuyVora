'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Lock, Mail, User, Loader2, ArrowRight } from 'lucide-react';

function RegisterContent() {
  const { register, user, showToast } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const redirect = searchParams.get('redirect') || '/';
      router.push(redirect);
    }
  }, [user, router, searchParams]);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      showToast('Please fill in all inputs.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    setSubmitting(true);
    const res = await register(name, email, password);
    setSubmitting(false);

    if (!res.success) {
      showToast(res.error || 'Registration failed.', 'error');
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
          Create Your Luxury Profile
        </h2>
      </div>

      {/* Register Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Name field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase text-stone-450 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="John Doe"
            className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880] transition-all"
          />
        </div>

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
            placeholder="Min 6 characters"
            className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880] transition-all"
          />
        </div>

        {/* Confirm Password field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase text-stone-450 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Confirm Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="Confirm password"
            className="w-full px-4 py-2.5 text-sm bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-xl text-[#1c1917] dark:text-[#f5f5f4] focus:outline-none focus:border-[#c5a880] transition-all"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-6 bg-[#1c1917] hover:bg-[#c5a880] text-white dark:bg-[#f5f5f4] dark:hover:bg-[#c5a880] dark:text-[#1c1917] dark:hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#c5a880]" />
              CREATING PROFILE...
            </>
          ) : (
            <>
              CREATE ACCOUNT
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Redirect Login */}
      <div className="text-center text-xs text-stone-400 font-light">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-[#c5a880] hover:underline">
          Sign In
        </Link>
      </div>

    </div>
  );
}

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] dark:bg-[#0c0c0b] flex flex-col justify-center items-center px-4 py-12">
      <Suspense fallback={
        <div className="text-stone-400 text-sm font-light">Loading signup details...</div>
      }>
        <RegisterContent />
      </Suspense>
    </main>
  );
}
