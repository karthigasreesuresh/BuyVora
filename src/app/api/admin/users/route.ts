import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required' }, { status: 403 });
    }

    // Get all registered customers (excluding password)
    const customers = await query(
      "SELECT id, name, email, role, created_at FROM users WHERE role = 'user' ORDER BY created_at DESC"
    );

    // For each customer, let's query their total order count and total spend
    const customerList = [];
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

    return NextResponse.json({ customers: customerList });
  } catch (error: any) {
    console.error('Admin users fetch error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
