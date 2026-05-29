# BuyVora — Premium Luxury E-Commerce

BuyVora is a state-of-the-art, professional, full-stack e-commerce web application built using **Next.js 15 (App Router)**, **TypeScript**, and **Tailwind CSS v4**. It features an elegant ivory/charcoal luxury design system, dynamic inventory checking, custom authentication, and an administrative dashboard panel.

---

## Key Features

1. **User Authentication**
   - Secure credential registration and login with HTTP-only cookies.
   - Decoupled Edge-compatible session middleware protecting pages.
   - Demo sandbox credentials for quick testing:
     - **Admin**: `admin@buyvora.com` / `admin123`
     - **Regular User**: `user@buyvora.com` / `user123`

2. **Catalog & Cart Lifecycle**
   - Dynamic search catalog with filter bars (price limits, categories, ratings) and sorting.
   - Interactive detail specs sheets and related product recommendations.
   - Shopping bag calculations tracking subtotals, VAT, shipping milestones, and stock limits.

3. **Checkout & Ordering**
   - Order shipping validation forms.
   - Mock Card Payment sandbox and Cash on Delivery methods.
   - Atomic inventory checking: order placements subtract items and verify stock availability before confirmation.
   - Visual invoice tracking stepper (`Placed` -> `Packed` -> `Shipped` -> `Delivered`).

4. **Administrative Panels**
   - Main dashboard aggregates total revenue, customer count, listings count, and recent orders log.
   - Full catalog CRUD modals (Add, Edit, and Delete products) with categories suggestions and auto-populated mockup image templates.
   - Dispatch logs to update dynamic shipment tracking statuses.
   - Customer index auditing orders frequency and customer lifetime spending value (LTV).

5. **Deployment-Ready Database Swapper**
   - **Local Run**: Zero-config built-in `node:sqlite` module. Automatically creates `buyvora.db` and seeds 12 premium products and demo profiles.
   - **Production (Vercel)**: Automatically switches to **PostgreSQL** when a `DATABASE_URL` or `POSTGRES_URL` environment variable is set. Automatically executes schema migrations and seeds data on server cold starts.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS v4 & Lucide Icons
- **Runtimes**: Node.js 22.5.0+ (Tested on Node v24)
- **Database**: Native SQLite (development) / PostgreSQL (production/deployment)
- **Authentication**: HTTP-Only cookie-based signed session tokens (HMAC SHA-256)

---

## Local Setup Instructions

1. **Clone the repository** and navigate to the project directory:
   ```bash
   cd BuyVora
   ```

2. **Install dependencies** (already completed in workspace):
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Access the application**: Open [http://localhost:3000](http://localhost:3000) in your browser.
   - The application will automatically create `buyvora.db` locally, run migrations, and populate the database with seed data on your first request.

---

## Production Deployment to Vercel

BuyVora is designed to deploy on Vercel with **zero manual configuration** and a 1-click database connection:

1. **Push your code to GitHub**: Create a repository and commit your files.
2. **Import project on Vercel**: Connect your GitHub account and import the repository.
3. **Connect a PostgreSQL Database**:
   - Go to the **Storage** tab on your Vercel Dashboard.
   - Click **Create Database** and select **Postgres** (Neon Serverless Postgres).
   - Link the database to your BuyVora project. Vercel automatically injects the `POSTGRES_URL` and `DATABASE_URL` environment variables.
4. **Deploy**:
   - Vercel will trigger a deployment build.
   - On the first page load, BuyVora detects the Postgres connection variables, automatically creates the users, products, orders, and carts tables, and seeds the default demo accounts and 12 luxury products.
   - Your production application is now 100% functional with permanent data persistence!
