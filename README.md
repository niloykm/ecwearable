# ECWEARABLE — Engineered Everyday Garments & Technical Wearables

High-performance technical apparel, everyday essentials, and curated garments engineered with 280 GSM French Terry, DWR 3-Layer Ripstop, 18.5µ Merino Wool, and 500D Cordura® ballistic nylon.

## Architecture & Tech Stack

- **Storefront & Admin Web App:** Next.js 15 (App Router, React 19, TypeScript)
- **Design System:** High-contrast monochrome zinc canvas (`#FFFFFF` / `#09090B`) with deep olive (`#365314`) and tactical orange (`#EA580C`) semantic accents, paired with `Plus Jakarta Sans` and `JetBrains Mono` (`tabular-nums`).
- **Motion & Transitions:** `framer-motion` with `<MotionConfig reducedMotion="user">`, route-level transitions (`src/app/template.tsx`), shared `layoutId` indicators, `<AnimatePresence>` drawers/panels, and scroll-progress/reveal primitives.
- **Local Preview Storage Mode:** Unified `Zustand` store (`src/store/useCommerceStore.ts`) persisted to browser `localStorage` for Cart, Wishlist, Unit (`IN` / `CM`), Currency (`BDT` / `USD`), sandbox checkout orders, and local admin SKU/order preview mutations.
- **Admin Access Control & Signed Media Uploads:** Server-verified HttpOnly HMAC-SHA256 session authentication (`ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET`) protecting `/admin/*`, `POST /api/upload/cloudinary`, `POST /api/products`, and `GET`/`POST /api/orders`. Cloudinary uploads enforce MIME type + magic-byte signature verification and a 5 MB file size limit.
- **Optional Reference Backend (`/backend`):** Modular NestJS + Prisma reference API scaffold (`ProductsModule`, `OrdersModule`, `CloudinaryModule`, `AnalyticsModule`) with `AdminAuthGuard` and a PostgreSQL Prisma schema blueprint (`backend/prisma/schema.prisma`). In the default preview deployment, storefront persistence runs locally in the browser rather than against a live PostgreSQL database.

## Environment Variables

Configure these server environment variables for admin sign-in and signed Cloudinary uploads:

- `ADMIN_PASSWORD` — Operations passkey for `/admin` and `/api/admin/login`
- `ADMIN_SESSION_SECRET` — Secret key used to sign/verify `ecw_admin_session` HttpOnly cookies
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name
- `CLOUDINARY_API_KEY` — Cloudinary API key
- `CLOUDINARY_API_SECRET` — Cloudinary API secret (server-only)

## Development

```bash
pnpm install
pnpm dev
pnpm lint
pnpm build
```
