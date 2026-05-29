import React from 'react';
import { query } from '@/lib/db';
import OrdersClient from '@/components/OrdersClient';

export default async function AdminOrdersPage() {
  let orders = [];
  try {
    const ordersData = await query(`
      SELECT o.*, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);

    // Parse JSON columns
    orders = ordersData.map((order) => {
      let items = [];
      let shippingAddress = {};
      try {
        items = JSON.parse(order.items);
      } catch (e) {}
      try {
        shippingAddress = JSON.parse(order.shipping_address);
      } catch (e) {}

      return {
        ...order,
        items,
        shipping_address: shippingAddress
      };
    });
  } catch (error) {
    console.error('Error fetching admin orders log:', error);
  }

  return (
    <div className="bg-[#faf9f6] dark:bg-[#0c0c0b] min-h-screen">
      <OrdersClient initialOrders={orders} />
    </div>
  );
}
