import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

// GET: Fetch orders list (Users get their own; Admins can fetch all)
export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Login required' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const fetchAll = searchParams.get('all') === 'true';

    let orders;
    if (fetchAll && user.role === 'admin') {
      orders = await query('SELECT * FROM orders ORDER BY created_at DESC');
    } else {
      orders = await query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [user.id]);
    }

    // Parse JSON fields (items and shipping_address) for client consumption
    const formattedOrders = orders.map((order) => {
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

    return NextResponse.json({ orders: formattedOrders });
  } catch (error: any) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Create a new order
export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Login required' }, { status: 401 });
    }

    const { items, total, shippingAddress, paymentMethod } = await request.json();

    if (!items || !Array.isArray(items) || items.length === 0 || !total || !shippingAddress || !paymentMethod) {
      return NextResponse.json({ error: 'Missing required order fields' }, { status: 400 });
    }

    // 1. Verify product stock availability before placing the order
    for (const item of items) {
      const products = await query('SELECT name, stock FROM products WHERE id = ?', [item.id || item.productId]);
      if (products.length === 0) {
        return NextResponse.json({ error: `Product not found: ${item.name}` }, { status: 404 });
      }
      
      const product = products[0];
      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}` },
          { status: 400 }
        );
      }
    }

    // 2. Perform inventory update (decrement stock)
    for (const item of items) {
      const productId = item.id || item.productId;
      await query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, productId]);
    }

    // 3. Create the order record
    const orderId = 'ord-' + crypto.randomBytes(4).toString('hex');
    const status = 'Placed';
    const paymentStatus = paymentMethod === 'COD' ? 'Pending' : 'Paid';

    await query(
      'INSERT INTO orders (id, user_id, items, total, status, shipping_address, payment_method, payment_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        orderId,
        user.id,
        JSON.stringify(items),
        parseFloat(total),
        status,
        JSON.stringify(shippingAddress),
        paymentMethod,
        paymentStatus
      ]
    );

    // 4. Clear user's cart in database
    await query('UPDATE carts SET items = ? WHERE user_id = ?', [JSON.stringify([]), user.id]);

    const newOrder = {
      id: orderId,
      user_id: user.id,
      items,
      total,
      status,
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
      payment_status: paymentStatus
    };

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch (error: any) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
