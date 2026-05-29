'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { SessionUser } from '@/lib/auth';

interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string;
  category: string;
  stock: number;
  quantity: number;
}

interface AppContextType {
  user: SessionUser | null;
  loading: boolean;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  addToCart: (product: any, quantity?: number) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  refreshUser: () => Promise<void>;
  toast: { message: string; type: 'success' | 'error' | null };
  showToast: (message: string, type: 'success' | 'error') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Toast notifications
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | null }>({
    message: '',
    type: null
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast.type) {
      const timer = setTimeout(() => {
        setToast({ message: '', type: null });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Calculate cart counts and totals
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // 1. Refresh user on mount
  const refreshUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        // If logged in, fetch cart from DB
        await fetchCartFromDb();
      } else {
        setUser(null);
        // Load guest cart from localStorage
        const localCart = localStorage.getItem('buyvora_cart');
        if (localCart) {
          setCart(JSON.parse(localCart));
        }
      }
    } catch (e) {
      console.error('Error refreshing session:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  // 2. Fetch cart from Database
  const fetchCartFromDb = async () => {
    try {
      const res = await fetch('/api/cart');
      const data = await res.json();
      if (data.items) {
        setCart(data.items);
      }
    } catch (e) {
      console.error('Error fetching database cart:', e);
    }
  };

  // 3. Sync cart to DB or LocalStorage
  const syncCart = async (updatedCart: CartItem[], currentUser: SessionUser | null = user) => {
    setCart(updatedCart);
    if (currentUser) {
      try {
        await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: updatedCart })
        });
      } catch (e) {
        console.error('Error syncing cart to database:', e);
      }
    } else {
      localStorage.setItem('buyvora_cart', JSON.stringify(updatedCart));
    }
  };

  // Auth: Login
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok && data.user) {
        setUser(data.user);
        showToast(`Welcome back, ${data.user.name}!`, 'success');
        
        // Merge guest cart with database cart on login
        const guestCartStr = localStorage.getItem('buyvora_cart');
        const guestCart = guestCartStr ? JSON.parse(guestCartStr) : [];
        
        // Fetch current database cart
        const cartRes = await fetch('/api/cart');
        const cartData = await cartRes.json();
        const dbCart = cartData.items || [];

        // Merge guest cart items into db cart
        const mergedCart = [...dbCart];
        for (const guestItem of guestCart) {
          const idx = mergedCart.findIndex((i) => i.id === guestItem.id);
          if (idx > -1) {
            // Cap at product stock
            mergedCart[idx].quantity = Math.min(mergedCart[idx].quantity + guestItem.quantity, mergedCart[idx].stock);
          } else {
            mergedCart.push(guestItem);
          }
        }
        
        // Clear local storage and sync merged cart
        localStorage.removeItem('buyvora_cart');
        await syncCart(mergedCart, data.user);
        
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (e) {
      return { success: false, error: 'Connection error' };
    }
  };

  // Auth: Register
  const register = async (name: string, email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();

      if (res.ok && data.user) {
        setUser(data.user);
        showToast(`Account created! Welcome, ${data.user.name}.`, 'success');
        
        // Sync any guest cart items to the new account
        const guestCartStr = localStorage.getItem('buyvora_cart');
        const guestCart = guestCartStr ? JSON.parse(guestCartStr) : [];
        localStorage.removeItem('buyvora_cart');
        await syncCart(guestCart, data.user);

        return { success: true };
      } else {
        return { success: false, error: data.error || 'Registration failed' };
      }
    } catch (e) {
      return { success: false, error: 'Connection error' };
    }
  };

  // Auth: Logout
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setCart([]);
      localStorage.removeItem('buyvora_cart');
      showToast('Logged out successfully', 'success');
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  // Cart: Add item
  const addToCart = (product: any, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.id === product.id);
    let updatedCart = [...cart];

    if (existingIndex > -1) {
      const newQty = updatedCart[existingIndex].quantity + quantity;
      if (newQty > product.stock) {
        showToast(`Cannot add more items. Only ${product.stock} items left in stock.`, 'error');
        updatedCart[existingIndex].quantity = product.stock;
      } else {
        updatedCart[existingIndex].quantity = newQty;
        showToast(`Added ${quantity} more ${product.name} to cart.`, 'success');
      }
    } else {
      if (quantity > product.stock) {
        showToast(`Only ${product.stock} items left in stock.`, 'error');
        updatedCart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          category: product.category,
          stock: product.stock,
          quantity: product.stock
        });
      } else {
        updatedCart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          category: product.category,
          stock: product.stock,
          quantity: quantity
        });
        showToast(`${product.name} added to cart.`, 'success');
      }
    }
    syncCart(updatedCart);
  };

  // Cart: Update quantity
  const updateCartQty = (productId: string, quantity: number) => {
    const existingIndex = cart.findIndex((item) => item.id === productId);
    if (existingIndex === -1) return;

    let updatedCart = [...cart];
    const item = updatedCart[existingIndex];

    if (quantity <= 0) {
      updatedCart.splice(existingIndex, 1);
      showToast(`${item.name} removed from cart.`, 'success');
    } else if (quantity > item.stock) {
      showToast(`Only ${item.stock} items available in stock.`, 'error');
      item.quantity = item.stock;
    } else {
      item.quantity = quantity;
    }
    
    syncCart(updatedCart);
  };

  // Cart: Remove item
  const removeFromCart = (productId: string) => {
    const item = cart.find((item) => item.id === productId);
    const updatedCart = cart.filter((item) => item.id !== productId);
    if (item) {
      showToast(`${item.name} removed from cart.`, 'success');
    }
    syncCart(updatedCart);
  };

  // Cart: Clear
  const clearCart = () => {
    syncCart([]);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        cart,
        cartCount,
        cartTotal,
        login,
        register,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        refreshUser,
        toast,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
