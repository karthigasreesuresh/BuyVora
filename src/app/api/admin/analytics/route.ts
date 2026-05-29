import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required' }, { status: 403 });
    }

    // 1. Fetch counts
    const productsRes = await query('SELECT COUNT(*) as count FROM products');
    const ordersRes = await query('SELECT COUNT(*) as count FROM orders');
    const usersRes = await query("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
    const revenueRes = await query('SELECT SUM(total) as sum FROM orders');

    const totalProducts = parseInt(productsRes[0]?.count ?? productsRes[0]?.COUNT ?? '0');
    const totalOrders = parseInt(ordersRes[0]?.count ?? ordersRes[0]?.COUNT ?? '0');
    const totalUsers = parseInt(usersRes[0]?.count ?? usersRes[0]?.COUNT ?? '0');
    
    // Sum can be null if there are no orders
    const totalRevenueRaw = revenueRes[0]?.sum ?? revenueRes[0]?.SUM ?? 0;
    const totalRevenue = totalRevenueRaw ? parseFloat(totalRevenueRaw) : 0;

    // 2. Fetch 5 recent orders joined with user names
    const recentOrders = await query(`
      SELECT o.*, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `);

    const formattedRecentOrders = recentOrders.map((order) => {
      let items = [];
      try {
        items = JSON.parse(order.items);
      } catch (e) {}
      
      return {
        ...order,
        items
      };
    });

    return NextResponse.json({
      metrics: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue
      },
      recentOrders: formattedRecentOrders
    });
  } catch (error: any) {
    console.error('Admin analytics error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
