# Fish Store — Implementation Plan

## Stack

| Layer | Choice | Why |
|---|---|---|
| **Frontend + Backend** | Next.js 14 (App Router) | File-based routing makes public/admin split clean, API routes built-in |
| **Database + Auth + Storage** | Supabase | Postgres, Auth, and file storage in one SDK — free tier sufficient for low traffic |
| **Styling** | Tailwind CSS | Fast to build with, no design system overhead |
| **Language** | Brazilian Portuguese (pt-BR) | Spelling, vocabulary, and tone follow Brazilian conventions |
| **Categories** | Peixes, Camarão, Frutos do Mar, Mariscos, Congelados | Initial product categories, expandable from the admin panel |
| **Hosting** | Vercel | Free tier, automatic HTTPS, env var management, deploys from GitHub |
| **WhatsApp** | `wa.me` deep link | No API needed, free, works immediately |

---

## Database Schema

```sql
products (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  description text,
  price       numeric(10,2) NOT NULL,
  category    text,
  image_url   text,
  available   boolean DEFAULT true,
  quantity    integer NOT NULL DEFAULT 0,
  created_at  timestamptz DEFAULT now()
)
```

> `available` can be toggled manually by the admin, independent of quantity.
> `quantity` is managed by the admin and displayed to customers.

---

## Project Structure

```
/app
  /page.tsx                  ← public store (product grid)
  /admin
    /page.tsx                ← product list + toggle availability + edit quantity
    /products/new/page.tsx   ← add new product form
    /products/[id]/edit/page.tsx ← edit product
/components
  ProductCard.tsx
  AdminProductRow.tsx
/lib
  supabase.ts                ← anon client (public) + server client (admin)
/middleware.ts               ← protects /admin/* routes
```

---

## Security

| Concern | Solution |
|---|---|
| Admin access | Supabase Auth (email/password) — no hardcoded credentials |
| Route protection | `middleware.ts` checks session before serving `/admin/*` |
| DB reads (public) | Anon key + Row Level Security (RLS): read-only, `available = true` only |
| DB writes (admin) | Authenticated Supabase client — RLS blocks unauthenticated mutations |
| Image uploads | File type + size validated server-side before upload to Supabase Storage |
| Secrets | All keys in environment variables — service role key never exposed to client |
| HTTPS | Enforced automatically by Vercel |
| SQL injection | Not possible — Supabase JS client uses parameterized queries |
| XSS | React escapes output by default; no `dangerouslySetInnerHTML` used |

**Core principle:** The public user can only read products where `available = true`. All writes are blocked at the database level via RLS — not just the UI.

---

## Features

### Public Store (`/`)
- Product grid with photo, name, price, quantity, and availability
- "Order via WhatsApp" button per product, pre-filling the message:
  ```
  https://wa.me/+YOURNUMBER?text=Olá, gostaria de pedir: [Product Name] - R$[price]
  ```
- Shows only available products

### Admin Panel (`/admin`)
- Login via Supabase Auth
- List all products (including unavailable ones)
- Toggle availability per product
- Edit quantity per product
- Add new product (name, description, price, category, quantity, image)
- Edit existing product

---

## WhatsApp Integration

Each product card has an "Order via WhatsApp" button that generates:

```
https://wa.me/+5573999459447?text=Olá, gostaria de pedir: [Product Name] - R$[price]
```

No Business API required. No cost. Works on any device.

---

## Cost Estimate

| Service | Cost |
|---|---|
| Vercel | Free |
| Supabase | Free (up to 500MB DB, 1GB storage) |
| Domain (optional) | ~$10–15/year |
| **Total** | **$0–$15/year** |

---

## Build Order

1. Scaffold Next.js app with Tailwind
2. Set up Supabase project — create `products` table + RLS policies
3. Configure Supabase Auth — create admin user
4. Build public product listing page
5. Add WhatsApp button with pre-filled message
6. Build admin panel (list, toggle availability, edit quantity)
7. Build add/edit product forms with image upload
8. Set up `middleware.ts` for admin route protection
9. Deploy to Vercel with environment variables
