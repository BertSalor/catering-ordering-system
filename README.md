# Savory Events — Full-Stack Catering Ordering System

A complete catering ordering platform: customers browse packages, build a cart,
check out, upload a payment receipt, and track their order through to
completion; admins manage packages, menus, orders, payments, customers, and
reviews from a dedicated dashboard.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS + React Router + Axios |
| Backend | Python + Django + Django REST Framework |
| Auth | JWT (access + refresh) via `djangorestframework-simplejwt` |
| Database | MySQL |

## Features

- JWT authentication (register, login, refresh, role-based permissions for `customer` vs `admin`)
- Catering packages with categories, images, guest capacity, and included menu items
- Shopping cart (add / update quantity / remove / clear)
- Checkout that recalculates prices **on the server** — the frontend never dictates the total
- Order lifecycle: `pending → confirmed → preparing → ready → completed`, plus `cancelled`, with a full audit trail (`OrderStatusHistory`)
- Payment receipt upload (image), admin verification/rejection, auto-confirms the order once verified
- Ratings & reviews, restricted to completed orders and de-duplicated per order+package
- Admin dashboard with live stats (customers, packages, orders by status, payments, total sales, top packages, recent orders)
- Admin management screens for Packages, Categories, Menu Items, Orders, Payments, Customers, Reviews, Reports
- Centralized Axios service layer with automatic JWT refresh on 401s
- Loading / empty / error / success states throughout, responsive Tailwind UI

## Project Structure

```
catering-ordering-system/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── config/                # settings, root urls, wsgi/asgi
│   ├── accounts/               # custom User model, JWT auth, profile, admin customer list
│   ├── packages/                # Category, CateringPackage, MenuItem
│   ├── orders/                  # Cart, CartItem, Order, OrderItem, OrderStatusHistory
│   ├── payments/                # Payment (receipt upload + verification)
│   ├── reviews/                 # Review
│   └── core/                    # shared permissions, error handling, admin dashboard stats
│
├── frontend/
│   ├── src/
│   │   ├── services/            # api.js (axios + JWT refresh) + one service per domain
│   │   ├── context/             # AuthContext, CartContext
│   │   ├── hooks/                # useAuth, useCart
│   │   ├── components/           # PackageCard, route guards, layout, shared UI
│   │   ├── pages/                 # customer pages
│   │   └── pages/admin/           # admin dashboard pages
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md
```

## 1. Prerequisites

- Python 3.11+
- Node.js 18+ and npm
- MySQL Server 8.x running locally (or reachable) with a database created for this app
- `pip` and `venv`

## 2. Database Setup

Create the MySQL database and a user with privileges on it (adjust names/password as you like — they must match your `.env`):

```sql
CREATE DATABASE catering_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'catering_user'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON catering_db.* TO 'catering_user'@'localhost';
FLUSH PRIVILEGES;
```

You can also use the MySQL `root` user for local development — just set `DB_USER=root` and `DB_PASSWORD` in `.env`.

## 3. Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt

# Copy and fill in your environment variables
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `backend/.env`:

```env
SECRET_KEY=generate-a-long-random-string
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost

DB_NAME=catering_db
DB_USER=root
DB_PASSWORD=your-mysql-password
DB_HOST=127.0.0.1
DB_PORT=3306

FRONTEND_URL=http://localhost:5173

ACCESS_TOKEN_LIFETIME_MIN=60
REFRESH_TOKEN_LIFETIME_DAYS=7
```

Then run migrations and start the server:

```bash
python manage.py makemigrations
python manage.py migrate

# Optional: seed a starter set of real Category rows (Wedding, Corporate, etc.)
python manage.py seed_categories

python manage.py runserver
```

Backend runs at **http://127.0.0.1:8000**. API root: **http://127.0.0.1:8000/api/**. Django admin: **http://127.0.0.1:8000/admin/**.

## 4. Admin Account Setup

Use the custom management command (recommended — it sets `role='admin'` correctly so the React admin dashboard grants access):

```bash
python manage.py create_admin --username admin --email admin@example.com --password "ChangeMe123!"
```

Alternatively, `python manage.py createsuperuser` also works for Django-admin access, but won't set the app-level `role` field — promote that user with `create_admin` afterwards (same username) if you want it to also work as an admin in the React dashboard.

## 5. Frontend Setup

```bash
cd frontend
npm install

cp .env.example .env        # Windows: copy .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000/api/
VITE_MEDIA_URL=http://127.0.0.1:8000
```

```bash
npm run dev
```

Frontend runs at **http://localhost:5173**.

## 6. Environment Variables Reference

**backend/.env**

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Django cryptographic signing key — never commit a real value |
| `DEBUG` | `True` for local dev, `False` in production |
| `ALLOWED_HOSTS` | Comma-separated hostnames Django will serve |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | MySQL connection |
| `FRONTEND_URL` | Used to configure CORS for the Vite dev server |
| `ACCESS_TOKEN_LIFETIME_MIN`, `REFRESH_TOKEN_LIFETIME_DAYS` | JWT lifetimes |

**frontend/.env**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL for all Axios requests (must end in `/api/`) |
| `VITE_MEDIA_URL` | Base URL used to resolve uploaded images (package/menu photos, receipts) |

## 7. API Endpoint Summary

All endpoints are prefixed with `/api/`. Protected endpoints require `Authorization: Bearer <access_token>`.

**Auth** (`/api/auth/`)
| Method | Endpoint | Access |
|---|---|---|
| POST | `register/` | Public |
| POST | `login/` | Public |
| POST | `refresh/` | Public (valid refresh token) |
| GET/PATCH | `profile/` | Authenticated |
| POST | `change-password/` | Authenticated |
| GET | `admin/customers/` | Admin only |

**Packages** (`/api/`)
| Method | Endpoint | Access |
|---|---|---|
| GET | `packages/` | Public (search, filter by category/price, ordering) |
| GET | `packages/<id>/` | Public |
| POST/PUT/PATCH/DELETE | `packages/<id>/` | Admin only |
| GET/POST/PUT/PATCH/DELETE | `categories/`, `categories/<id>/` | Read: public · Write: admin |
| GET/POST/PUT/PATCH/DELETE | `menu-items/`, `menu-items/<id>/` | Read: public · Write: admin |

**Cart** (`/api/`)
| Method | Endpoint | Access |
|---|---|---|
| GET / DELETE | `cart/` | Authenticated (view / clear own cart) |
| GET/POST/PATCH/DELETE | `cart/items/`, `cart/items/<id>/` | Authenticated (own cart only) |

**Orders** (`/api/`)
| Method | Endpoint | Access |
|---|---|---|
| GET | `orders/` | Authenticated (own orders; admin sees all) |
| POST | `orders/` | Authenticated (creates from cart; server recalculates total) |
| GET | `orders/<id>/` | Owner or admin |
| PATCH | `orders/<id>/cancel/` | Owner (if cancellable) or admin |
| PATCH | `orders/<id>/update_status/` | Admin only |

**Payments** (`/api/`)
| Method | Endpoint | Access |
|---|---|---|
| GET | `payments/` | Authenticated (own payments; admin sees all) |
| POST | `payments/` | Authenticated (multipart upload with `receipt_image`) |
| PATCH | `payments/<id>/verify/` | Admin only |

**Reviews** (`/api/`)
| Method | Endpoint | Access |
|---|---|---|
| GET | `reviews/` | Public |
| POST | `reviews/` | Authenticated (must own a completed order containing the package) |
| DELETE | `reviews/<id>/` | Owner or admin |

**Dashboard** (`/api/`)
| Method | Endpoint | Access |
|---|---|---|
| GET | `admin/dashboard-stats/` | Admin only |

All list endpoints are paginated (`page`, `page_size` are supported via DRF's `PageNumberPagination` where applicable) and return the shape:
```json
{ "success": true, "message": "...", "data": [...] }
```
Errors follow:
```json
{ "success": false, "message": "...", "errors": { "field": ["..."] } }
```

## 8. Frontend Routes

**Customer:** `/`, `/register`, `/login`, `/packages`, `/packages/:id`, `/cart`, `/checkout`, `/payment/:orderId`, `/my-orders`, `/orders/:id`, `/orders/:id/track`, `/reviews`, `/profile`

**Admin (under `/admin`, protected by role):** `/admin` (dashboard), `/admin/packages`, `/admin/categories`, `/admin/menu-items`, `/admin/orders`, `/admin/payments`, `/admin/customers`, `/admin/reviews`, `/admin/reports`

## 9. URLs

- Frontend: **http://localhost:5173**
- Backend API: **http://127.0.0.1:8000/api/**
- Django Admin: **http://127.0.0.1:8000/admin/**

## 10. Core Workflow (end-to-end)

Register → Login → Browse Packages → View Package → Add to Cart → Checkout →
Order Created (`pending`) → Upload Payment Receipt → Admin Verifies Payment
(order auto-moves to `confirmed`) → Admin sets `preparing` → `ready` →
`completed` → Customer tracks status at every step → Customer leaves a
Review for a package in that completed order.

## 11. Security Notes

- No secrets are hardcoded — everything sensitive is read from `.env` (see `.env.example` files, which contain no real values)
- Passwords are hashed via Django's built-in auth system; JWT access/refresh tokens rotate and blacklist on refresh
- Prices are **always** recalculated server-side from the live `CateringPackage.price` at order-creation time — the frontend's displayed total is informational only
- Admin-only endpoints are protected with a dedicated `IsAdmin` / `IsAdminOrReadOnly` permission class, checked on every write
- Uploaded images (package photos, menu photos, payment receipts) are validated for file type (`.jpg/.jpeg/.png/.webp`) and size (≤5MB) server-side
- Structured error responses never leak Django stack traces

## 12. Known Limitations

- **This environment has no outbound network access**, so `pip install` and `npm install` could not be executed here, and the app could not be run end-to-end against a live MySQL instance during development. All code was written to match Django/DRF/React/Tailwind conventions and was verified with `python -m py_compile` (all 30+ backend `.py` files) and `tsc --noEmit` (all 50 frontend `.js/.jsx` files) — both passed with zero errors — but you should run through the workflow once locally after `pip install -r requirements.txt` and `npm install` to confirm your specific MySQL/Node versions behave as expected, and fix any environment-specific issues that surface.
- No automated test suite is included (see "Recommended Next Improvements").
- No taxes, delivery fees, or discount/coupon codes are modeled in the order total.
- Email/SMS notifications (order confirmation, status changes) are not implemented — status changes are only visible in-app.
- Payment methods (GCash/Maya/Bank Transfer) are recorded manually via receipt upload; there's no live payment gateway integration.
- No image cropping/optimization pipeline — uploaded images are stored as-is.
- The admin "Orders" list shows a lightweight expandable row rather than a full modal with all order data; use `/orders/:id` (or the customer view) for the complete breakdown, or extend `AdminOrders.jsx` with a detail drawer.

## 13. Recommended Next Improvements

- Add a `pytest`/`APITestCase` suite (registration, login, package CRUD, order creation/validation, payment upload, review creation, permissions) and a frontend testing setup (Vitest + React Testing Library)
- Add email notifications on order status changes and payment verification (Django signals + `django.core.mail` or a transactional email provider)
- Integrate a real payment gateway (PayMongo, Stripe) instead of manual receipt upload, while keeping manual upload as a fallback for cash
- Add coupon codes / delivery fees / tax line items to the order total calculation
- Add pagination controls and bulk actions to the admin Orders/Payments tables, plus CSV export for Reports
- Add image optimization (e.g., via `Pillow` thumbnailing) for uploaded package/menu photos
- Add rate limiting on auth endpoints (`django-ratelimit` or DRF throttling) to harden against brute-force login attempts
- Move media storage to S3-compatible object storage for production deployments (local `MEDIA_ROOT` doesn't scale/persist well on most hosts)
