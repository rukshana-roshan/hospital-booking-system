# Hostinger VPS-la Deploy Panradhu (step by step)

Indha guide follow pannina, `https://unga-domain.lk` la website + Spring Boot API + MySQL ellam oru Hostinger VPS-la run aagum.

> **Mukkiyam:** Hostinger *Web / Premium / Business / Cloud hosting*-la Java run aagadhu. **VPS plan** (KVM 1 or above) dhaan venum.

---

## 1. VPS ready pannunga (hPanel)

1. hPanel → **VPS** → **Operating System** → **Ubuntu 24.04** (or 22.04) "Plain OS" select pannunga.
2. Root password set pannunga. VPS **IP address**-a note pannunga.

## 2. Domain-a VPS-ku point pannunga

hPanel → **Domains** → unga domain → **DNS / Nameservers** → DNS records:

| Type | Name | Points to |
|---|---|---|
| A | `@` | VPS IP |
| A | `www` | VPS IP |

DNS update aaga 5 nimisham – sila mani neram aagalaam.

## 3. Project-a VPS-ku upload pannunga

**Option A – GitHub (recommended):** project-a GitHub repo-la push pannunga, apram VPS-la:

```bash
ssh root@VPS_IP
apt-get update && apt-get install -y git
git clone https://github.com/USERNAME/anaverse.git /root/anaverse
```

**Option B – ZIP file:** unga computer-la irundhu:

```bash
scp anaverse-healthcare.zip root@VPS_IP:/root/
ssh root@VPS_IP
apt-get update && apt-get install -y unzip && cd /root && unzip anaverse-healthcare.zip
```

## 4. Photos

34 photos-um `frontend/public/images/`-la already irukku, thaniyaa onnum panna vendaam. Doctor photos AI-generated fictional aatkal: live-ku munnadi real doctors photos-a same file name-la maathunga (`IMAGES.md` paarunga).

## 5. Oru command-la full setup

```bash
cd /root/anaverse
bash deploy/setup-vps.sh unga-domain.lk unga@email.com
```

Idhu automatic-aa:

- Java 17, Maven, MySQL 8, Nginx, Node 20, Certbot install pannum
- `anaverse` database + user create panni, strong random password set pannum
- JWT secret + admin password generate panni `/etc/anaverse/anaverse.env` la save pannum
- Firewall (SSH, HTTP, HTTPS mattum open)
- Backend jar + frontend build panni deploy pannum
- Free SSL (Let's Encrypt) set panni HTTPS-ku redirect pannum
- Daily 2:30 AM MySQL backup (`/var/backups/anaverse`, 14 naal)

Kadaisi-la **admin email + password** screen-la kaattum. Adha safe-aa save pannunga.

> Certbot fail aanaa (DNS innum update aagala-na), konja neram kalichu indha command run pannunga:
> `certbot --nginx -d unga-domain.lk -d www.unga-domain.lk --agree-tos --redirect`

## 6. Check pannunga

- `https://unga-domain.lk` open pannunga
- `/login` la admin-aa login panni **Admin Dashboard** paarunga
- Test booking onnu pannunga (`/book`)

## 7. Card payment (PayHere) on pannradhu

Ippo site **test payment mode**-la irukku. Card form kaattum, aanaa unmaiyaana panam edukkaadhu, screen-la "Test payment mode" nu theliva kaattum.

Unmaiyaana card payment-ku:

1. https://www.payhere.lk-la **business account** create pannunga. Business registration documents, bank account details kekkum. Approve aaga sila naal aagalaam.
2. Approve aanadhum: PayHere → **Settings → Domains & Credentials** → unga domain (`unga-domain.lk`) add pannunga. Anga **Merchant ID**-um **Merchant Secret**-um kidaikkum.
3. VPS-la settings maathunga:
   ```bash
   nano /etc/anaverse/anaverse.env
   ```
   ```
   PAYMENT_PROVIDER=payhere
   PAYHERE_MERCHANT_ID=1234567
   PAYHERE_MERCHANT_SECRET=xxxxxxxx
   PAYHERE_SANDBOX=false
   PUBLIC_URL=https://unga-domain.lk
   ```
4. `systemctl restart anaverse-api`

Mudhalla test panna: https://sandbox.payhere.lk-la sandbox account create panni, `PAYHERE_SANDBOX=true` vechu, sandbox merchant ID/secret pottu try pannunga. Sari-aa work aanadhum live details-ku maathunga.

**Eppadi work aagum:** patient "Pay" button click pannina, PayHere-oda secure page-ku pogum. Anga card number, expiry, CVC type pannuvaanga. Payment success aanadhum PayHere namma server-ku signed message anuppum. Signature sari-aa irundhaa mattum dhaan booking **Confirmed** aagum. Card number namma server-ku varaadhu, save-um aagaadhu.

Booking pannina 15 nimishathukkulla pay pannalaina, slot automatic-aa release aagidum. Paid booking-a cancel pannina, Admin Dashboard-la **Refund required** nu kaattum. Refund-a PayHere merchant portal-la irundhu pannunga.

## 8. Live-ku poradhukku munnadi (mukkiyam)

1. `src/lib/config.ts` la hospital name, phone numbers, address, hours, statistics-a unmaiyaana details-aa maathunga. Stats verify aanadhum `isSample: false`, real doctors pottadhum `demoContent: false`.
2. Real doctors-a `doctors` table-la add pannunga; fictional demo doctors-a remove pannunga.
3. `/etc/anaverse/anaverse.env` la `SEED_DEMO_DATA=false` set pannunga. Demo accounts delete pannunga:
   ```bash
   mysql anaverse -e "DELETE FROM users WHERE email IN ('doctor@anaverse.lk','reception@anaverse.lk','patient@anaverse.lk');"
   systemctl restart anaverse-api
   ```
4. Privacy Policy & Terms-a Sri Lanka lawyer-kitta review pannunga.

## 9. Update pannradhu (code maathina apram)

```bash
cd /root/anaverse && git pull      # or upload the new files
bash deploy/deploy.sh
```

## 10. Useful commands

| Velai | Command |
|---|---|
| API logs paakka | `journalctl -u anaverse-api -f` |
| API restart | `systemctl restart anaverse-api` |
| API status | `systemctl status anaverse-api` |
| Nginx test/reload | `nginx -t && systemctl reload nginx` |
| Database open | `mysql anaverse` |
| Manual backup | `mysqldump anaverse > backup.sql` |
| Secrets / settings | `nano /etc/anaverse/anaverse.env` (maathina apram API restart) |

## 11. Problems & fixes

| Problem | Fix |
|---|---|
| Site open aagudhu, aanaa doctors list / booking work aagala | `journalctl -u anaverse-api -n 100` paarunga. Mostly DB password or `JWT_SECRET` problem |
| Login aagudhu aanaa udane logout aagudhu | HTTP-la open panreenga. HTTPS (certbot) set pannunga; `COOKIE_SECURE=true` HTTPS-la mattum work aagum |
| 502 Bad Gateway | API start aagala: `systemctl status anaverse-api` |
| Payment aachu aanaa booking "Awaiting payment"-laye irukku | PayHere notify server-ku varala. `PUBLIC_URL` sari-aa? HTTPS on-aa? `journalctl -u anaverse-api | grep -i payhere` paarunga. Merchant Secret domain-ku match aaganum |
| `mvn` build memory error | KVM 1-la swap add pannunga: `fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile` |
