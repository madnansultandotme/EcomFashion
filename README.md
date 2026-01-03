# Depth-5 Fashion E-Commerce Platform

Full-stack e-commerce application with Depth-5 navigation architecture for clothing products.

## Deploying to Vercel

1. **Set up MongoDB Atlas** (free tier works):
   - Create account at https://www.mongodb.com/atlas
   - Create a cluster and get connection string
   - Whitelist `0.0.0.0/0` in Network Access

2. **Deploy to Vercel**:
   - Push code to GitHub
   - Import project in Vercel
   - Add Environment Variables:
     - `MONGODB_URI` = your MongoDB Atlas connection string
     - `JWT_SECRET` = any secure random string
     - `JWT_EXPIRES_IN` = 7d

3. **Seed the database** (run locally once):
   ```bash
   # Set MONGODB_URI to your Atlas connection string in .env
   npm run seed
   ```

## Local Development

## 5-Depth Navigation Flow

1. **Depth 1 - Home**: Landing page with featured products and category previews
2. **Depth 2 - Categories**: Browse all clothing categories (Men's, Women's, Kids, etc.)
3. **Depth 3 - Category Products**: View products filtered by selected category
4. **Depth 4 - Product Detail**: Full product information with images and description
5. **Depth 5 - Actions**: Add to Cart, Update Quantity, Checkout

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Make sure MongoDB is running locally

# 3. Seed the database with clothing products
npm run seed

# 4. Start the server
npm run dev

# 5. Open http://localhost:3000
```

## Demo Credentials

After running `npm run seed`:

- **Admin**: admin@store.com / admin123
- **User**: john@example.com / user123

## Features

- 30 clothing products across 6 categories
- Full CRUD operations for products and categories (Admin)
- Shopping cart with quantity management
- Order placement and payment simulation
- Order status management (Admin)
- Responsive Tailwind CSS design
- JWT authentication with role-based access

## API Endpoints

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/products` - List products
- `GET /api/products/:id` - Get product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)
- `GET /api/categories` - List categories
- `POST /api/cart` - Add to cart
- `POST /api/orders` - Place order
