import React from 'react';
import { query } from '@/lib/db';
import { Users, Mail, ShoppingBag, DollarSign } from 'lucide-react';

export default async function AdminCustomersPage() {
  let customerList: any[] = [];
  try {
    const customers = await query(
      "SELECT id, name, email, role, created_at FROM users WHERE role = 'user' ORDER BY created_at DESC"
    );

    // Compute order counts and spend per customer
    for (const customer of customers) {
      const stats = await query(
        "SELECT COUNT(*) as order_count, SUM(total) as total_spend FROM orders WHERE user_id = ?",
        [customer.id]
      );
      
      const orderCount = parseInt(stats[0]?.order_count ?? stats[0]?.ORDER_COUNT ?? '0');
      const totalSpendRaw = stats[0]?.total_spend ?? stats[0]?.TOTAL_SPEND ?? 0;
      const totalSpend = totalSpendRaw ? parseFloat(totalSpendRaw) : 0;

      customerList.push({
        ...customer,
        orderCount,
        totalSpend
      });
    }
  } catch (error) {
    console.error('Error loading admin customer directory:', error);
  }

  return (
    <div className="space-y-10">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
          Customer Directory
        </h1>
        <p className="text-sm text-stone-500 font-light mt-2">
          Directory of registered customers, purchases frequency, and user lifetime values.
        </p>
      </div>

      {/* Customers Table Card */}
      <div className="bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {customerList.length > 0 ? (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-stone-50/50 dark:bg-stone-900/10 text-[10px] font-bold uppercase text-stone-400 tracking-wider border-b border-stone-100 dark:border-stone-800/40">
                  <th className="py-4 px-6 w-20">Avatar</th>
                  <th className="py-4 px-6">Customer Details</th>
                  <th className="py-4 px-6">Email Address</th>
                  <th className="py-4 px-6">Registered On</th>
                  <th className="py-4 px-6">Orders Placed</th>
                  <th className="py-4 px-6 text-right">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="text-xs font-light divide-y divide-stone-100 dark:divide-stone-800/35 text-stone-700 dark:text-stone-300">
                {customerList.map((customer) => (
                  <tr key={customer.id} className="hover:bg-stone-50/30 dark:hover:bg-stone-800/10 transition-colors">
                    
                    {/* Avatar */}
                    <td className="py-4 px-6">
                      <div className="w-9 h-9 rounded-full bg-[#c5a880]/15 flex items-center justify-center text-[#c5a880] font-semibold text-xs border border-[#c5a880]/20 shrink-0">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                    </td>

                    {/* Customer Info */}
                    <td className="py-4 px-6">
                      <p className="font-semibold text-stone-800 dark:text-stone-200">{customer.name}</p>
                      <p className="text-[10px] text-stone-400 font-mono mt-0.5">{customer.id}</p>
                    </td>

                    {/* Email */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 font-medium text-stone-650 dark:text-stone-350">
                        <Mail className="w-3.5 h-3.5 opacity-40 shrink-0" />
                        {customer.email}
                      </div>
                    </td>

                    {/* Registered On */}
                    <td className="py-4 px-6">
                      {new Date(customer.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>

                    {/* Order Count */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 font-semibold text-stone-700 dark:text-stone-300">
                        <ShoppingBag className="w-3.5 h-3.5 opacity-40 shrink-0" />
                        {customer.orderCount} orders
                      </div>
                    </td>

                    {/* Lifetime Spend */}
                    <td className="py-4 px-6 text-right font-bold text-stone-850 dark:text-stone-100">
                      <div className="inline-flex items-center gap-0.5 justify-end">
                        <DollarSign className="w-3.5 h-3.5 opacity-40 shrink-0 text-emerald-500" />
                        {customer.totalSpend.toFixed(2)}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-20 text-stone-400 font-light flex flex-col items-center justify-center gap-4">
              <Users className="w-12 h-12 text-[#c5a880] opacity-40" />
              <p>No registered customers cataloged in database.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
