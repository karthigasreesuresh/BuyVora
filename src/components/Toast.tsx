'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast() {
  const { toast } = useApp();

  if (!toast.type || !toast.message) return null;

  return (
    <div className="fixed top-6 right-6 z-50 animate-fade-in pointer-events-none">
      <div className={`flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl glass-panel border ${
        toast.type === 'success' 
          ? 'border-[#c5a880]/30 text-[#1c1917] dark:text-[#f5f5f4]' 
          : 'border-red-500/20 text-red-600 dark:text-red-400'
      }`}>
        {toast.type === 'success' ? (
          <CheckCircle2 className="w-5 h-5 text-[#c5a880] shrink-0" />
        ) : (
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
        )}
        <span className="text-sm font-medium tracking-wide">{toast.message}</span>
      </div>
    </div>
  );
}
