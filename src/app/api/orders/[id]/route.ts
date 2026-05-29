import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

// GET: Fetch details of a single order (Customer who owns it OR Admin)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Login required' }, { status: 401 });
    }

    const orders = await query('SELECT * FROM orders WHERE id = ?', [id]);
    if (orders.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const order = orders[0];

    // Restrict access: must be owner of order or admin
    if (order.user_id !== user.id && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Access denied' }, { status: 403 });
    }

    // Format fields for frontend
    let items = [];
    let shippingAddress = {};
    try {
      items = JSON.parse(order.items);
    } catch (e) {}
    try {
      shippingAddress = JSON.parse(order.shipping_address);
    } catch (e) {}

    const formattedOrder = {
      ...order,
      items,
      shipping_address: shippingAddress
    };

    return NextResponse.json({ order: formattedOrder });
  } catch (error: any) {
    console.error('Fetch order detail error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT: Update order status or payment status (Admin Only)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required' }, { status: 403 });
    }

    const { status, payment_status } = await request.json();

    // Verify order exists
    const existing = await query('SELECT id FROM orders WHERE id = ?', [id]);
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Dynamic SQL updates based on what is provided
    if (status && payment_status) {
      await query('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?', [status, payment_status, id]);
    } else if (status) {
      await query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    } else if (payment_status) {
      await query('UPDATE orders SET payment_status = ? WHERE id = ?', [payment_status, id]);
    } else {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    }

    // Fetch the updated order to return it
    const updated = await query('SELECT * FROM orders WHERE id = ?', [id]);
    const updatedOrder = updated[0];
    
    let items = [];
    let shippingAddress = {};
    try {
      items = JSON.parse(updatedOrder.items);
    } catch (e) {}
    try {
      shippingAddress = JSON.parse(updatedOrder.shipping_address);
    } catch (e) {}

    return NextResponse.json({
      message: 'Order updated successfully',
      order: {
        ...updatedOrder,
        items,
        shipping_address: shippingAddress
      }
    });
  } catch (error: any) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
