import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

// GET: Retrieve the logged-in user's cart
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ items: [] }); // Return empty cart for guests without erroring
    }

    const carts = await query('SELECT items FROM carts WHERE user_id = ?', [user.id]);
    
    if (carts.length === 0) {
      return NextResponse.json({ items: [] });
    }

    try {
      const items = JSON.parse(carts[0].items);
      return NextResponse.json({ items });
    } catch (e) {
      return NextResponse.json({ items: [] });
    }
  } catch (error: any) {
    console.error('Fetch cart error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Save/update the logged-in user's cart
export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Login required' }, { status: 401 });
    }

    const { items } = await request.json();

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Items must be a JSON array' }, { status: 400 });
    }

    // Database-agnostic upsert logic (compatible with both SQLite and Postgres)
    const existing = await query('SELECT user_id FROM carts WHERE user_id = ?', [user.id]);
    const itemsJson = JSON.stringify(items);

    if (existing.length > 0) {
      await query('UPDATE carts SET items = ? WHERE user_id = ?', [itemsJson, user.id]);
    } else {
      await query('INSERT INTO carts (user_id, items) VALUES (?, ?)', [user.id, itemsJson]);
    }

    return NextResponse.json({ success: true, items });
  } catch (error: any) {
    console.error('Save cart error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
