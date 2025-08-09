# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is an e-commerce data utilities project that provides query functions for a SQLite database. The project uses TypeScript with ES modules and the `sqlite` library (wrapper around sqlite3).

## Database Schema

The SQLite database (`ecommerce.db`) contains tables for a complete e-commerce system including:

- customers, addresses, customer_segments, customer_activity_log
- products, categories, inventory, warehouses  
- orders, order_items
- reviews
- promotions

See `src/schema.ts` for the complete database schema definition with all table structures and relationships.

## Project Structure

- `src/main.ts` - Entry point that initializes database and creates schema
- `src/schema.ts` - Database schema creation functions (12 tables total)
- `src/queries/` - Directory containing all query modules:
  - `customer_queries.ts` - Customer-related queries
  - `product_queries.ts` - Product catalog queries
  - `order_queries.ts` - Order management queries
  - `analytics_queries.ts` - Analytics and reporting queries
  - `inventory_queries.ts` - Inventory management queries
  - `promotion_queries.ts` - Promotion queries
  - `review_queries.ts` - Product review queries
  - `shipping_queries.ts` - Shipping queries

## Development Commands

```bash
# Install dependencies and initialize Claude settings
npm run setup

# Run TypeScript files directly (main entry point)
npm run sdk

# TypeScript compilation (configured for ES2022, ES modules)
npx tsc
```

## Database Architecture

- Uses sqlite/sqlite3 with Promise-based API
- Database file: `ecommerce.db` (created automatically)
- All foreign key relationships properly defined
- Supports complex queries with JOINs across related tables

## Working with Queries

The sqlite library returns Promises directly - no manual Promise wrapping needed:

- Single record queries: `await db.get(query, params)`
- Multiple record queries: `await db.all(query, params)`
- Always use parameterized queries (`?` placeholders) to prevent SQL injection
- Functions are async/await based, not callback-based

Example query pattern:

```typescript
export async function getCustomerByEmail(
  db: Database,
  email: string
): Promise<any> {
  const query = `SELECT * FROM customers WHERE email = ?`;
  return await db.get(query, [email]);
}
```

## TypeScript Configuration

- Target: ES2022 with ES modules
- Strict mode enabled
- Output directory: `./dist/`
- Uses `tsx` for direct TypeScript execution

## Critical Guidance

- All database queries must be written in `./src/queries/` directory
- Use async/await pattern, not manual Promise wrapping
- Database instance is opened in `main.ts` and passed to query functions
- Schema is automatically created on startup via `createSchema()`
