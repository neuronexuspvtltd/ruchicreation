# Ruchi Creation — Gifting Moments

A luxury personalized gifting showcase & WhatsApp enquiry catalogue built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Firebase** (Firestore + Auth), and **Cloudinary**.

> Note: This is intentionally a **showcase & WhatsApp enquiry catalogue** (no cart, checkout, or payment gateway).

## Quick Start

```bash
npm install
npm run dev
```

When `.env` is not yet configured, the app gracefully runs in **Preview Mode** using clearly labeled demo products and localStorage persistence so you can test the entire storefront and Admin Dashboard immediately.

## Production Setup

1. Copy `.env.example` to `.env` and fill in your **Firebase Web App** credentials (`VITE_FIREBASE_*`).
2. Deploy `firestore.rules` to your Firestore database.
3. Grant Admin access to your Firebase Auth user using **one** of:
   - Add a document at `/admins/<USER_UID>` in Firestore (e.g. `{ role: "admin" }`), **or**
   - Set custom claim `{ admin: true }` via Firebase Admin SDK.
4. Configure **Cloudinary** (`VITE_CLOUDINARY_CLOUD_NAME` and either a restricted unsigned upload preset `VITE_CLOUDINARY_UPLOAD_PRESET`, or a backend signature endpoint `VITE_CLOUDINARY_SIGN_ENDPOINT`). Never put `CLOUDINARY_API_SECRET` in frontend `VITE_*` variables.
5. Update your real **WhatsApp number**, **Instagram URL**, and **business email** in `.env` or directly inside **Admin → Settings**.

## Architecture

- `src/components/` — Reusable UI (`Navbar`, `Footer`, `ProductCard`, `ProductModal`, `LightboxModal`, `FloatingWhatsApp`, `Reveal`, `SparkleField`, `ScrollProgress`)
- `src/pages/` — Public storefront pages (`HomePage`, `CataloguePage`, `ProductDetailPage`, `AboutPage`, `ContactPage`)
- `src/admin/` — Protected Admin Console (`AdminLoginPage`, `AdminLayout`, `AdminOverviewPage`, `AdminProductsPage`, `AdminCategoriesPage`, `AdminSettingsPage`)
- `src/firebase/` — Firebase app, auth, and Firestore initialization
- `src/cloudinary/` — Validated, compressed image upload service
- `src/services/` — Catalogue CRUD service with automatic local demo fallback
- `firestore.rules` — Admin-only write & schema-validated Firestore Security Rules
