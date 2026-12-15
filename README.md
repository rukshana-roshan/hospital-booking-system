# Anaverse Healthcare

**Exceptional Care. Healthier Lives.** A hospital website and appointment management system for the Sri Lankan market.

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form + Zod, Framer Motion, Lucide icons |
| Backend | Java 17, Spring Boot 3.3, Spring Security (JWT in HTTP-only cookie, BCrypt), Spring Data JPA, Flyway |
| Database | MySQL 8 (VPS) or PostgreSQL 15+ (Render). Flyway picks `db/migration/mysql` or `db/migration/postgresql` automatically |
| Hosting | **Render** (Docker + managed PostgreSQL, see **RENDER-DEPLOY.md**) or **Hostinger VPS** (MySQL + Nginx, see **HOSTINGER-DEPLOY.md**) |

> Hostinger **shared / web / cloud hosting cannot run Java**. Use a Hostinger **VPS** plan.

---

## Folder layout

```
anaverse/
├── backend/                Spring Boot API
│   ├── src/main/java/com/anaverse/healthcare/
│   │   ├── config/         Security, properties, demo data seeder
│   │   ├── domain/         JPA entities (User, Doctor, Appointment, ContactMessage)
│   │   ├── dto/            Request/response records + validation
│   │   ├── repository/     Spring Data repositories
│   │   ├── security/       JWT service, cookie filter
│   │   ├── service/        Business logic (auth, slots, booking)
│   │   └── web/            REST controllers + error handling
│   └── src/main/resources/
│       ├── application.yml
│       ├── db/migration/   Flyway SQL migrations (MySQL schema)
│       └── seed/doctors.json  Fictional demo doctor profiles
├── frontend/               React app (21 pages)
│   ├── src/lib/config.ts   ← hospital name, phones, address, hours, stats, currency
│   ├── src/data/           Services, facilities, articles, FAQs, demo testimonials
│   ├── src/i18n/           Translation layer (English now; Tamil/Sinhala ready)
│   ├── public/images/      Photos go here (see IMAGES.md)
│   └── scripts/optimize-images.mjs
├── deploy/                 Hostinger VPS scripts (setup, deploy, nginx, systemd)
├── shared/make_doctors.py  Regenerates demo doctor data for both apps
├── IMAGES.md               Every photo the site expects
└── HOSTINGER-DEPLOY.md     Step-by-step deployment guide (Tamil + English)
```

## Pages

Home · About · Services · Service details · Find a Doctor · Doctor profile · Book an Appointment · Facilities · Health Articles · Article · Contact · FAQ · Emergency · Register · Login · Patient Dashboard · Doctor Dashboard · Admin/Front-desk Dashboard · Privacy Policy · Terms · 404

## Run locally

Requirements: Java 17+, Maven 3.9+, MySQL 8, Node 18+.

```bash
# 1. Database
mysql -u root -p -e "CREATE DATABASE anaverse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER 'anaverse'@'localhost' IDENTIFIED BY 'change-me';
  GRANT ALL ON anaverse.* TO 'anaverse'@'localhost';"

# 2. API  (http://localhost:8080). Flyway creates the tables on first start.
cd backend
mvn spring-boot:run

# 3. Website (http://localhost:5173). /api calls are proxied to :8080.
cd ../frontend
npm install
npm run dev
```

### Demo logins (created when `SEED_DEMO_DATA=true`)

| Role | Email | Password |
|---|---|---|
| Admin | `ADMIN_EMAIL` (default `admin@anaverse.lk`) | `ADMIN_PASSWORD` (default `Admin@12345`, random on the VPS) |
| Doctor | doctor@anaverse.lk | Demo@12345 |
| Front desk | reception@anaverse.lk | Demo@12345 |
| Patient | patient@anaverse.lk | Demo@12345 |

**Before going live:** set `SEED_DEMO_DATA=false`, delete the demo accounts, change the admin password, and replace the fictional doctors with real, verified profiles.

## Configuration

Backend settings are environment variables (see `backend/src/main/resources/application.yml` and `deploy/anaverse.env.example`):

| Variable | Purpose |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | MySQL connection |
| `JWT_SECRET` | 32+ character secret for signing sign-in tokens (**required in production**) |
| `JWT_EXPIRY_HOURS` | How long a sign-in lasts (default 12) |
| `COOKIE_SECURE` | `true` when served over HTTPS |
| `CORS_ORIGINS` | Only needed if the frontend is on another domain |
| `SEED_DEMO_DATA` | Create fictional doctors and demo accounts on an empty database |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account (created only if no admin exists) |

Frontend branding is in **`frontend/src/lib/config.ts`**: name, phone numbers (emergency 1990 + hospital lines), email, address, opening hours, currency (LKR), headline statistics, and the `demoContent` / `stats.isSample` flags that show the "demonstration" labels.

## Online card payments (PayHere)

Booking flow: choose doctor → date & time → details → **pay by card** → confirmed.

- When a patient books, the slot is **held for 15 minutes** (`PENDING_PAYMENT`). The appointment becomes **CONFIRMED only after a successful payment**. Unpaid holds are released automatically every minute.
- Card details are typed on **PayHere's secure checkout page** (Visa, Mastercard, Amex). This server never receives card numbers, so the site stays outside PCI card-data scope. Only the result, amount and last 4 digits are stored (`payments` table).
- PayHere tells the server about the result by calling `POST /api/payments/payhere/notify`. The server checks the `md5sig` signature, the merchant ID, amount and currency before confirming anything. The browser's return page only *shows* the status.
- If a paid appointment is cancelled, or a payment arrives after the hold expired, the payment is flagged **Refund required** in the Admin Dashboard.

| Variable | Purpose |
|---|---|
| `PAYMENT_PROVIDER` | `test` (default) = labelled test mode, no money moves. `payhere` = real card payments |
| `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET` | From PayHere → Settings → Domains & Credentials (secret is per domain) |
| `PAYHERE_SANDBOX` | `true` for sandbox.payhere.lk test accounts, `false` for live |
| `PUBLIC_URL` | Your site address, e.g. `https://anaverse.lk`; used for return, cancel and notify URLs |
| `PAYMENT_HOLD_MINUTES` | How long a slot is held while paying (default 15) |

**Receipts:** after a successful payment the patient sees a **View receipt** button (`/receipt/<reference>`), with receipt number, patient, doctor, appointment, amount, card type and last 4 digits, and PayHere transaction ID. It prints cleanly or saves as PDF from the browser. Receipts are shown only to the signed-in patient, to staff, or to someone who enters the booking email (`GET /api/payments/receipt/{reference}?email=`). Patients also find them in their dashboard; staff find them in the Admin Dashboard.

**Test mode cards:** `4242 4242 4242 4242` succeeds, `4000 0000 0000 0002` is declined. Test mode never contacts a bank and is clearly labelled on screen.

The notify URL must be reachable from the internet (it is, on the VPS behind Nginx). Local development cannot receive PayHere notifications, so use test mode locally.

## API overview

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` · `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Public (204 when signed out) |
| GET | `/api/doctors` · `/api/doctors/{slug}` · `/api/doctors/{slug}/slots?date=YYYY-MM-DD` | Public |
| POST | `/api/appointments` | Public (linked to account when signed in) |
| GET | `/api/appointments/me` · PATCH `/api/appointments/{id}/cancel` | Patient |
| GET | `/api/doctor/appointments` · PATCH `/api/doctor/appointments/{id}/status` | Doctor (own patients only) |
| GET | `/api/admin/stats` · `/api/admin/appointments` · `/api/admin/messages` | Admin, Receptionist |
| PATCH | `/api/admin/appointments/{id}/status` · `/api/admin/messages/{id}/handled` | Admin, Receptionist |
| GET/PATCH | `/api/admin/users` · `/api/admin/users/{id}/role` | Admin |
| GET | `/api/payments/status/{reference}` | Public (no personal details) |
| POST | `/api/payments/checkout` | Public: returns the signed PayHere form fields |
| POST | `/api/payments/payhere/notify` | PayHere only (signature verified) |
| POST | `/api/payments/test/complete` | Test mode only (403 when PayHere is on) |
| POST | `/api/contact` | Public |

### Security notes

- Passwords hashed with BCrypt (cost 12). Public registration can only create **Patient** accounts.
- Sign-in token is a signed JWT in an `HttpOnly; SameSite=Strict` cookie (also `Secure` in production), so JavaScript cannot read it and browsers do not send it cross-site.
- Role-based access on every endpoint; doctors can only change their own appointments.
- Double booking is blocked twice: in code, and by a MySQL unique index on active slots.
- The API listens only on `127.0.0.1`; Nginx is the only public entry point.

### Linking a real doctor to a login

1. The doctor registers (or an admin creates the account), then the admin changes their role to **Doctor** in the Admin Dashboard.
2. Link the account to the doctor profile:
   ```sql
   UPDATE doctors SET user_id = (SELECT id FROM users WHERE email='dr.name@hospital.lk') WHERE slug='doctor-slug';
   ```

## Adding doctors

Insert into the `doctors` table (MySQL Workbench / phpMyAdmin / SQL). `available_days` is a comma list such as `MONDAY,WEDNESDAY,FRIDAY`; `start_time`/`end_time` set the clinic session and `slot_minutes` its appointment length. Put the portrait at `frontend/public/images/doctors/<slug>.webp`.

## Tamil and Sinhala

All navigation labels go through `src/i18n/index.ts`. Add translations to the `ta` and `si` dictionaries and call `setLocale('ta')` from a language switcher. Fonts already cover Latin; add `@fontsource/noto-sans-tamil` and `@fontsource/noto-sans-sinhala` when the translations are added.
