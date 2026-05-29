import crypto from 'crypto';

// Password hashing utility using Node.js native crypto
export function hashPassword(password: string): string {
  const salt = 'buyvora_salt_premium_2026';
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

let dbInstance: any = null;
let pgPoolInstance: any = null;
let isPostgres = false;

if (typeof window === 'undefined') {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (databaseUrl) {
    isPostgres = true;
    const pgPkg = 'pg';
    const { Pool } = require(pgPkg);
    pgPoolInstance = new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false }
    });
  } else {
    const req = eval('require');
    const { DatabaseSync } = req('node:sqlite');
    const path = require('path');
    const isVercel = process.env.VERCEL === '1';
    // If running on Vercel, use the writable /tmp directory; otherwise local buyvora.db
    const dbPath = isVercel ? '/tmp/buyvora.db' : path.resolve(process.cwd(), 'buyvora.db');
    dbInstance = new DatabaseSync(dbPath);
  }
}

let initPromise: Promise<void> | null = null;

export async function ensureDbInitialized() {
  if (typeof window === 'undefined') {
    if (!initPromise) {
      initPromise = initDb();
    }
    await initPromise;
  }
}

// Unified query execution helper
export async function query(sql: string, params: any[] = []): Promise<any[]> {
  if (typeof window !== 'undefined') {
    throw new Error('Database queries can only be run on the server side.');
  }

  // Prevent infinite loops by avoiding initialization for queries that are part of initDb itself
  const isInitQuery = 
    sql.includes('CREATE TABLE') || 
    sql.includes('SELECT COUNT(*) as count FROM users') || 
    sql.includes('SELECT COUNT(*) as count FROM products') || 
    sql.includes('INSERT INTO users') || 
    sql.includes('INSERT INTO products');

  if (!isInitQuery) {
    await ensureDbInitialized();
  }

  // 1. PostgreSQL Driver
  if (isPostgres) {
    // Translate standard "?" placeholders to PostgreSQL "$1, $2..." placeholders
    let index = 1;
    const postgresSql = sql.replace(/\?/g, () => `$${index++}`);
    const res = await pgPoolInstance.query(postgresSql, params);
    return res.rows;
  }

  // 2. SQLite Driver
  const stmt = dbInstance.prepare(sql);
  const isSelect = sql.trim().toUpperCase().startsWith('SELECT');

  if (isSelect) {
    // Return all matching rows, converted to plain objects to satisfy React 19 serialization
    const rows = stmt.all(...params);
    return rows.map((row: any) => ({ ...row }));
  } else {
    // Execute write query
    const result = stmt.run(...params);
    // Mimic PostgreSQL behavior by returning the metadata if requested
    return [{ changes: result.changes, lastInsertRowid: result.lastInsertRowid }];
  }
}

// Perform initial migrations and seeding
export async function initDb() {
  if (typeof window !== 'undefined') return;

  console.log(`[BuyVora DB] Initializing DB. Mode: ${isPostgres ? 'PostgreSQL' : 'SQLite'}`);

  // Create tables using syntax compatible with both SQLite and PostgreSQL
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      image_url TEXT NOT NULL,
      rating REAL NOT NULL,
      stock INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS carts (
      user_id TEXT PRIMARY KEY,
      items TEXT NOT NULL
    );
  `);

  // Check if users table is empty and seed default accounts
  const existingUsers = await query('SELECT COUNT(*) as count FROM users');
  const userCount = parseInt(existingUsers[0]?.count || existingUsers[0]?.COUNT || '0');

  if (userCount === 0) {
    console.log('[BuyVora DB] Seeding default accounts...');
    
    // Seed Admin
    const adminPassword = hashPassword('admin123');
    await query(
      'INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      ['admin-id-111', 'Vora Admin', 'admin@buyvora.com', adminPassword, 'admin']
    );

    // Seed Regular User
    const userPassword = hashPassword('user123');
    await query(
      'INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      ['user-id-222', 'John Doe', 'user@buyvora.com', userPassword, 'user']
    );
  }

  // Check if products table is empty and seed realistic luxury products
  const existingProducts = await query('SELECT COUNT(*) as count FROM products');
  const productCount = parseInt(existingProducts[0]?.count || existingProducts[0]?.COUNT || '0');

  if (productCount === 0) {
    console.log('[BuyVora DB] Seeding luxury products...');
    
    const seedProducts = [
      {
        id: 'prod-001',
        name: 'Vora Chrono-Elite Watch',
        description: 'An elegant luxury timepiece featuring a minimalist face, scratch-resistant sapphire crystal glass, and a premium Italian tanned leather strap.',
        price: 349.99,
        category: 'Watches',
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        rating: 4.8,
        stock: 15
      },
      {
        id: 'prod-002',
        name: 'Acoustic-X Studio Headphones',
        description: 'Immersive sound quality with industry-leading hybrid active noise cancellation, custom-tuned drivers, and memory-foam ear cushions wrapped in soft lambskin.',
        price: 299.99,
        category: 'Audio',
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        rating: 4.9,
        stock: 10
      },
      {
        id: 'prod-003',
        name: 'Classic Acetate Sunglasses',
        description: 'Timeless silhouette crafted from premium bio-acetate, equipped with polarized CR-39 lenses for 100% UVA/UVB protection and elegant gold hardware detailing.',
        price: 189.99,
        category: 'Eyewear',
        image_url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80',
        rating: 4.6,
        stock: 25
      },
      {
        id: 'prod-004',
        name: 'Classic Leather Rucksack',
        description: 'A spacious and durable everyday companion handcrafted from full-grain vegetable-tanned leather, featuring a padded 16" laptop sleeve and quick-access brass buckles.',
        price: 245.00,
        category: 'Bags',
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
        rating: 4.7,
        stock: 8
      },
      {
        id: 'prod-005',
        name: 'Vora Key-Tactile Keyboard',
        description: 'Compact 75% layout mechanical keyboard with customized silent tactile switches, hot-swappable sockets, high-grade dye-sub keycaps, and solid walnut housing.',
        price: 159.99,
        category: 'Electronics',
        image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
        rating: 4.9,
        stock: 12
      },
      {
        id: 'prod-006',
        name: 'OmniSphere Smart Speaker',
        description: 'High-fidelity smart speaker offering 360-degree room-filling audio, touch-sensitive glass controls, sleek wool fabric finish, and seamless Wi-Fi and Bluetooth connectivity.',
        price: 179.99,
        category: 'Audio',
        image_url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80',
        rating: 4.5,
        stock: 20
      },
      {
        id: 'prod-007',
        name: 'Bifold Saffiano Wallet',
        description: 'Sleek wallet meticulously crafted from scratch-resistant Saffiano leather. Designed with 8 card slots, dual cash slots, and RFID blocking technology.',
        price: 79.99,
        category: 'Accessories',
        image_url: 'https://images.unsplash.com/photo-1627124765135-5627e5127983?w=800&auto=format&fit=crop&q=80',
        rating: 4.7,
        stock: 35
      },
      {
        id: 'prod-008',
        name: 'Aura Ambient Desk Lamp',
        description: 'Artfully designed desk lamp with custom dimmable warm LED technology, touch control base, and a hand-blown frosted glass shade mounted on an anodized brass stem.',
        price: 120.00,
        category: 'Home Office',
        image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
        rating: 4.4,
        stock: 18
      },
      {
        id: 'prod-009',
        name: 'Premium Leather Chelsea Boots',
        description: 'Classic Chelsea silhouette crafted from water-resistant calfskin leather, complete with elastic side gores, custom cushioned cork midsoles, and a durable studded rubber outsole.',
        price: 210.00,
        category: 'Footwear',
        image_url: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&auto=format&fit=crop&q=80',
        rating: 4.8,
        stock: 14
      },
      {
        id: 'prod-010',
        name: 'Merino Wool Desk Mat',
        description: 'Spacious workspace desk pad made from premium 100% natural Merino wool felt, featuring a non-slip natural rubber backing to protect your desk and enhance mouse control.',
        price: 49.99,
        category: 'Home Office',
        image_url: 'https://images.unsplash.com/photo-1632292224971-0d45778bd364?w=800&auto=format&fit=crop&q=80',
        rating: 4.6,
        stock: 40
      },
      {
        id: 'prod-011',
        name: 'Vora Nomad Suitcase',
        description: 'Premium lightweight cabin-sized suitcase built with an aerospace-grade polycarbonate shell, silent 360-degree spinner wheels, and an integrated TSA-approved combination lock.',
        price: 280.00,
        category: 'Bags',
        image_url: 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=800&auto=format&fit=crop&q=80',
        rating: 4.9,
        stock: 9
      },
      {
        id: 'prod-012',
        name: 'Nomad Insulated Flask',
        description: 'Premium double-walled vacuum-insulated stainless steel water bottle, finished in a durable matte black powder coating. Keeps drinks ice cold for 24 hours or piping hot for 12.',
        price: 34.99,
        category: 'Accessories',
        image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
        rating: 4.7,
        stock: 50
      }
    ];

    for (const p of seedProducts) {
      await query(
        'INSERT INTO products (id, name, description, price, category, image_url, rating, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [p.id, p.name, p.description, p.price, p.category, p.image_url, p.rating, p.stock]
      );
    }
  }

  console.log('[BuyVora DB] DB initializations finished successfully.');
}
