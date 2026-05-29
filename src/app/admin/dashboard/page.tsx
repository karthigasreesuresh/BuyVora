import React from 'react';
import Link from 'next/link';
import { query } from '@/lib/db';
import { ShoppingBag, ClipboardList, Users, DollarSign, ArrowRight, PlusCircle } from 'lucide-react';

export default async function AdminDashboardPage() {
  // Initialize metrics and recent orders
  let metrics = {
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0
  };
  let recentOrders: any[] = [];

  try {
    const productsRes = await query('SELECT COUNT(*) as count FROM products');
    const ordersRes = await query('SELECT COUNT(*) as count FROM orders');
    const usersRes = await query("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
    const revenueRes = await query('SELECT SUM(total) as sum FROM orders');

    metrics.totalProducts = parseInt(productsRes[0]?.count ?? productsRes[0]?.COUNT ?? '0');
    metrics.totalOrders = parseInt(ordersRes[0]?.count ?? ordersRes[0]?.COUNT ?? '0');
    metrics.totalUsers = parseInt(usersRes[0]?.count ?? usersRes[0]?.COUNT ?? '0');
    
    const sumRaw = revenueRes[0]?.sum ?? revenueRes[0]?.SUM ?? 0;
    metrics.totalRevenue = sumRaw ? parseFloat(sumRaw) : 0;

    // Fetch 5 recent orders joined with user name
    const ordersData = await query(`
      SELECT o.*, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `);

    recentOrders = ordersData.map((order) => {
      let items = [];
      try {
        items = JSON.parse(order.items);
      } catch (e) {}
      return {
        ...order,
        items
      };
    });
  } catch (error) {
    console.error('Error loading admin analytics dashboard:', error);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Placed': return 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/50';
      case 'Packed': return 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200/50';
      case 'Shipped': return 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border-purple-200/50';
      case 'Delivered': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200/50';
      default: return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  const cardConfig = [
    { title: 'Total Revenue', value: `$${metrics.totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-emerald-500 bg-emerald-500/10' },
    { title: 'Orders Placed', value: metrics.totalOrders.toString(), icon: ClipboardList, color: 'text-[#c5a880] bg-[#c5a880]/10' },
    { title: 'Total Products', value: metrics.totalProducts.toString(), icon: ShoppingBag, color: 'text-blue-500 bg-blue-500/10' },
    { title: 'Active Customers', value: metrics.totalUsers.toString(), icon: Users, color: 'text-purple-500 bg-purple-500/10' },
  ];

  return (
    <div className="space-y-10">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extralight tracking-tight text-stone-850 dark:text-stone-100">
            Administrative Space
          </h1>
          <p className="text-sm text-stone-500 font-light mt-2">
            Overview metrics and activity summaries for BuyVora.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardConfig.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="bg-white dark:bg-[#171715] p-6 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block">
                  {card.title}
                </span>
                <span className="text-2xl font-bold text-stone-800 dark:text-stone-100 block">
                  {card.value}
                </span>
              </div>
              <div className={`p-4 rounded-2xl shrink-0 ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Recent Orders Card */}
        <div className="lg:col-span-2 bg-white dark:bg-[#171715] rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-stone-100 dark:border-stone-850/40 flex justify-between items-center">
            <h3 className="text-sm font-semibold tracking-wider text-stone-800 dark:text-stone-200 uppercase">
              Recent Transactions
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold tracking-wider text-[#c5a880] hover:underline uppercase flex items-center gap-1"
            >
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentOrders.length > 0 ? (
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="bg-stone-50/50 dark:bg-stone-900/10 text-[10px] font-bold uppercase text-stone-400 tracking-wider border-b border-stone-100 dark:border-stone-800/40">
                    <th className="py-4 px-6">ID</th>
                    <th className="py-4 px-6">Customer</th>
                    <th className="py-4 px-6">Total</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs font-light divide-y divide-stone-100 dark:divide-stone-800/35 text-stone-700 dark:text-stone-300">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50/30 dark:hover:bg-stone-800/10 transition-colors">
                      <td className="py-4 px-6 font-mono font-medium text-stone-600 dark:text-stone-400">{order.id}</td>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-stone-800 dark:text-stone-200">{order.customer_name}</p>
                        <p className="text-[10px] text-stone-400 truncate max-w-[150px]">{order.customer_email}</p>
                      </td>
                      <td className="py-4 px-6 font-bold text-stone-800 dark:text-stone-100">${order.total.toFixed(2)}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-0.5 text-[9px] font-bold uppercase rounded-md border ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <Link
                          href={`/order-success/${order.id}`}
                          className="text-stone-400 hover:text-[#c5a880] font-semibold uppercase tracking-wider"
                        >
                          Invoice
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-12 text-stone-400 font-light">
                No transactions recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white dark:bg-[#171715] p-6 rounded-3xl border border-stone-200/50 dark:border-stone-850/50 shadow-xs space-y-6">
          <h3 className="text-sm font-semibold tracking-wider text-stone-850 dark:text-stone-200 uppercase border-b border-stone-100 dark:border-stone-800/40 pb-4">
            Management Panel
          </h3>

          <div className="space-y-4">
            
            <Link
              href="/admin/products?action=new"
              className="flex items-center gap-4 p-4 border border-stone-200/40 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-900 rounded-2xl group transition-all"
            >
              <div className="p-3 bg-[#c5a880]/15 rounded-xl text-[#c5a880] group-hover:bg-[#c5a880] group-hover:text-white transition-colors duration-300">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 uppercase tracking-wider">Add New Product</p>
                <p className="text-[10px] text-stone-400 mt-0.5">Upload a new item to catalog.</p>
              </div>
            </Link>

            <Link
              href="/admin/products"
              className="flex items-center gap-4 p-4 border border-stone-200/40 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-900 rounded-2xl group transition-all"
            >
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 uppercase tracking-wider">Configure Catalog</p>
                <p className="text-[10px] text-stone-400 mt-0.5">Edit pricing, stock, and info.</p>
              </div>
            </Link>

            <Link
              href="/admin/orders"
              className="flex items-center gap-4 p-4 border border-stone-200/40 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-900 rounded-2xl group transition-all"
            >
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors duration-300">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 uppercase tracking-wider">Dispatch Orders</p>
                <p className="text-[10px] text-stone-400 mt-0.5">Update shipment tracking codes.</p>
              </div>
            </Link>

          </div>
        </div>

      </div>

    </div>
  );
}
