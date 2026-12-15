# Render-la Deploy Panradhu (website + API + database)

Website + Spring Boot API serndha oru **web service** Render-la create aagum (`render.yaml` Blueprint). Database-ku unga Render-la already irukkura PostgreSQL-a (`bookease-db`) share pannum: Anaverse tables thaniyaa `anaverse` schema-la irukkum, salon data-va thodaadhu. Vera database (Render paid / Supabase / Neon) use panna, adhoda URL-a `DATABASE_URL`-la podunga.

> Render-la managed **MySQL illai**, PostgreSQL mattum dhaan irukku. Indha project rendaiyum support pannum: Render-la PostgreSQL, Hostinger VPS-la MySQL. Code onnu dhaan, database-a paarthu sariyaana migration (`db/migration/postgresql` or `mysql`) automatic-aa run aagum.

## Free plan-oda limits (theriñjukonga)

| | Free plan |
|---|---|
| Web service | 15 nimisham yaarum use pannalaina sleep aagum. Adutha visitor vandhaa thirumba start aaga ~1 nimisham aagum. 512 MB RAM. |
| PostgreSQL | 1 GB. **30 naal-la expire aagum.** Apram 14 naal-kulla paid plan-ku upgrade pannalaina data delete aagidum. Oru account-ku oru free database mattum. |

Demo / portfolio-ku free plan podhum. Unmaiyaana hospital-ku **Starter web service + Basic Postgres** (paid) use pannunga. Appo sleep aagaadhu, data expire aagaadhu, daily backup-um irukkum.

## Steps

1. **Code-a GitHub-la podunga** (repo: `hospital-booking-system`). `render.yaml` and `Dockerfile` repo-oda root-la irukkanum.
2. https://dashboard.render.com → sign in (GitHub account vechu).
3. **New → Blueprint** → unga GitHub repo-va select pannunga.
4. `DATABASE_URL` kekkum: Render → database (`bookease-db`) → **Connect** → **Internal Database URL**-a copy panni paste pannunga → **Apply**. `anaverse-healthcare` web service create aagum. Mudhal build 5–10 nimisham aagum (Docker: React build + Maven build).
5. Mudinjadhum `https://anaverse-healthcare.onrender.com` maadhiri oru link kidaikkum. Adhu dhaan unga website.

## Admin login

- Email: `admin@anaverse.lk`
- Password: Render → **anaverse-healthcare → Environment → ADMIN_PASSWORD** (Render random-aa generate pannirukkum)

Demo logins (`patient@anaverse.lk`, `doctor@anaverse.lk`, `reception@anaverse.lk`, password `Demo@12345`) `SEED_DEMO_DATA=true` irukkum varai irukkum.

## Card payments

Mudhalla `PAYMENT_PROVIDER=test` (test mode, unmaiyaana panam illai). PayHere account approve aanadhum, Render → Environment-la idha add pannunga:

```
PAYMENT_PROVIDER=payhere
PAYHERE_MERCHANT_ID=...
PAYHERE_MERCHANT_SECRET=...
PAYHERE_SANDBOX=false
```

PayHere → Domains & Credentials-la unga Render domain (`anaverse-healthcare.onrender.com`, illa unga custom domain) add pannanum. Return / notify URL-ku Render-oda `RENDER_EXTERNAL_URL` automatic-aa use aagum. Custom domain vechaa `PUBLIC_URL=https://unga-domain.lk`-um set pannunga.

## Custom domain

Render → service → **Settings → Custom Domains** → `www.unga-domain.lk` add pannunga → Render kaattura DNS record-a unga domain provider-la (Hostinger DNS) podunga. SSL free-aa automatic-aa varum.

## Update pannradhu

GitHub-ku push pannina Render automatic-aa thirumba deploy pannum (`autoDeploy: true`).

## Problems

| Problem | Fix |
|---|---|
| Build fail | Render → service → **Events / Logs**-la error paarunga |
| "Out of memory" | Free plan 512 MB. Starter plan-ku maathunga |
| Site first time slow-aa open aagudhu | Free plan sleep. Paid plan-la idhu nadakkaadhu |
| 30 naal apram data illai | Free Postgres expire aagiduchu. Paid plan-ku upgrade pannunga |
