'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ClipboardList, Calendar, DollarSign, ArrowRight, Check, Eye } from 'lucide-react';
import Link from 'next/link';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image_url: string;
}

interface Order {
  id: string;
  user_id: string;
  items: OrderItem[];
  total: number;
  status: string;
  shipping_address: any;
  payment_method: string;
  payment_status: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
}

interface OrdersClientProps {
  initialOrders: Order[];
}

export default function OrdersClient({ initialOrders }: OrdersClientProps) {
  const { showToast } = useApp();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Update order status trigger
  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();

      if (res.ok && data.order) {
        const updated = orders.map((o) => {
          if (o.id === orderId) {
            // Keep customer details that came from database JOIN
            return {
              ...data.order,
              customer_name: o.customer_name,
              customer_email: o.customer_email
            };
          }
          return o;
        });
        setOrders(updated);
        showToast(`Order status updated to "${newStatus}"!`, 'success');
      } else {
        showToast(data.error || 'Failed to update order status.', 'error');
      }
    } catch (e) {
      showToast('Connection error. Failed to update status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Placed': return 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/50';
      case 'Packed': return 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200/50';
      case 'Shipped': return 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border-purple-200/50';
      case 'Delivered': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200/50';
      default: return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  return (
    <div className="space-y-10">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
          Order Management
        </h1>
        <p className="text-sm text-stone-500 font-light mt-2">
          Track and dispatch client orders, edit delivery status, and review receipts.
        </p>
      </div>

      {/* Orders Table Card */}
      <div className="bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {orders.length > 0 ? (
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-stone-50/50 dark:bg-stone-900/10 text-[10px] font-bold uppercase text-stone-400 tracking-wider border-b border-stone-100 dark:border-stone-800/40">
                  <th className="py-4 px-6 w-28">Order ID</th>
                  <th className="py-4 px-6">Placed On</th>
                  <th className="py-4 px-6">Customer Details</th>
                  <th className="py-4 px-6">Ordered Items</th>
                  <th className="py-4 px-6">Total Bill</th>
                  <th className="py-4 px-6">Payment Method</th>
                  <th className="py-4 px-6">Delivery status</th>
                  <th className="py-4 px-6 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="text-xs font-light divide-y divide-stone-100 dark:divide-stone-800/35 text-stone-700 dark:text-stone-300">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-stone-50/30 dark:hover:bg-stone-800/10 transition-colors">
                    
                    {/* ID */}
                    <td className="py-4 px-6 font-mono font-medium text-stone-600 dark:text-stone-400">
                      {order.id}
                    </td>

                    {/* Placed On */}
                    <td className="py-4 px-6 font-medium">
                      {new Date(order.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>

                    {/* Customer Info */}
                    <td className="py-4 px-6">
                      <p className="font-semibold text-stone-800 dark:text-stone-200">{order.customer_name}</p>
                      <p className="text-[10px] text-stone-400 truncate max-w-[150px]">{order.customer_email}</p>
                    </td>

                    {/* Ordered Items */}
                    <td className="py-4 px-6">
                      <div className="max-w-[200px] space-y-1">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="truncate text-[10px] font-medium text-stone-600 dark:text-stone-400">
                            {item.name} <span className="text-stone-400 font-light">×{item.quantity}</span>
                          </p>
                        ))}
                      </div>
                    </td>

                    {/* Total */}
                    <td className="py-4 px-6 font-bold text-stone-850 dark:text-stone-100">
                      ${order.total.toFixed(2)}
                    </td>

                    {/* Payment details */}
                    <td className="py-4 px-6 uppercase tracking-wider text-[10px] font-semibold text-stone-500">
                      <span className="block">{order.payment_method}</span>
                      <span className={`text-[9px] font-bold ${order.payment_status === 'Paid' ? 'text-emerald-500' : 'text-amber-500'}`}>
                        {order.payment_status}
                      </span>
                    </td>

                    {/* Status Dropdown */}
                    <td className="py-4 px-6">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`px-2 py-1 text-[10px] font-bold uppercase rounded-md border focus:outline-none cursor-pointer ${getStatusColor(order.status)}`}
                      >
                        <option value="Placed">Placed</option>
                        <option value="Packed">Packed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>

                    {/* Actions Invoice link */}
                    <td className="py-4 px-6 text-right shrink-0">
                      <Link
                        href={`/order-success/${order.id}`}
                        className="text-stone-450 hover:text-[#c5a880] inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-[10px]"
                        title="View Customer Invoice"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Invoice
                      </Link>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-20 text-stone-400 font-light">
              No orders found in database history.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
