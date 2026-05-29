import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

// GET: Fetch products with filters, search, and sorting
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const category = searchParams.get('category')?.trim() || '';
    const priceMin = searchParams.get('priceMin')?.trim() || '';
    const priceMax = searchParams.get('priceMax')?.trim() || '';
    const ratingMin = searchParams.get('ratingMin')?.trim() || '';
    const sortBy = searchParams.get('sortBy')?.trim() || '';

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params: any[] = [];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }
    
    if (priceMin) {
      const min = parseFloat(priceMin);
      if (!isNaN(min)) {
        sql += ' AND price >= ?';
        params.push(min);
      }
    }
    
    if (priceMax) {
      const max = parseFloat(priceMax);
      if (!isNaN(max)) {
        sql += ' AND price <= ?';
        params.push(max);
      }
    }
    
    if (ratingMin) {
      const rat = parseFloat(ratingMin);
      if (!isNaN(rat)) {
        sql += ' AND rating >= ?';
        params.push(rat);
      }
    }
    
    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ?)';
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern);
    }

    // Sort order
    if (sortBy === 'price-asc') {
      sql += ' ORDER BY price ASC';
    } else if (sortBy === 'price-desc') {
      sql += ' ORDER BY price DESC';
    } else if (sortBy === 'rating-desc') {
      sql += ' ORDER BY rating DESC';
    } else {
      sql += ' ORDER BY created_at DESC';
    }

    const products = await query(sql, params);
    return NextResponse.json({ products });
  } catch (error: any) {
    console.error('Fetch products error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Add new product (Admin Only)
export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required' }, { status: 403 });
    }

    const { name, description, price, category, image_url, stock } = await request.json();

    if (!name || !description || price === undefined || !category || !image_url || stock === undefined) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const parsedPrice = parseFloat(price);
    const parsedStock = parseInt(stock);

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json({ error: 'Price must be a positive number' }, { status: 400 });
    }

    if (isNaN(parsedStock) || parsedStock < 0) {
      return NextResponse.json({ error: 'Stock must be a non-negative integer' }, { status: 400 });
    }

    const productId = 'prod-' + crypto.randomBytes(4).toString('hex');
    const rating = 5.0; // Default rating for new products

    await query(
      'INSERT INTO products (id, name, description, price, category, image_url, rating, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [productId, name.trim(), description.trim(), parsedPrice, category.trim(), image_url.trim(), rating, parsedStock]
    );

    const newProduct = {
      id: productId,
      name,
      description,
      price: parsedPrice,
      category,
      image_url,
      rating,
      stock: parsedStock
    };

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (error: any) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
