# Evergreen Beddings

Premium bedding storefront for individuals and hospitality buyers in Nigeria.

## Stack
Next.js App Router, TypeScript, Tailwind CSS 4, React Three Fiber, Three.js and Motion.

## Run locally
```bash
pnpm install
pnpm dev
```
Open http://localhost:3000.

## Catalogue content
Edit `src/data/products.ts`. All initial catalogue products and prices are clearly marked as demo content and must be replaced with approved Evergreen inventory and prices before launch. Add real product photographs under `public/images/` and update each product's `image` field.

## WhatsApp
The public business number is configured in `src/lib/site.ts` as 2347036131649. Customer-entered text is URL-encoded using URLSearchParams. Opening WhatsApp does not mean an order is paid or confirmed.

## 3D
The showroom uses a procedural, lightweight React Three Fiber scene rather than a downloaded model. It is dynamically imported and has a CSS fallback. The primary scene depicts crisp white hotel-style bedding with white duvet and pillows.

## Before launch
Replace demo products/prices; supply approved images; verify sizes, colours, fabrics and availability; test WhatsApp on mobile and desktop; run typecheck/lint/build; deploy to Vercel.

## Security
No customer data is persisted or sent to a backend in this version. Do not render product text as raw HTML. Do not add private credentials to public environment variables. If an admin/backend is introduced, validate all input server-side and enforce authorization at the data layer.