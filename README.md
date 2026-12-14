# Mediqor — Medical Billing Website + Admin Panel

A fast, production-ready website for a medical billing / revenue cycle management company, with a full admin panel and a PostgreSQL database.

**Stack:** Next.js 15 (React 19, server rendering) · PostgreSQL 16 · Prisma · Docker · Caddy (automatic HTTPS)

---

## What's included

### Public website
- Home page: hero (3 layouts: animated revenue dashboard, lead-capture form, or full-width photo; dark or light), rotating specialty headline, key numbers, services, process, comparison table, specialties, case studies, testimonials, revenue calculator, certifications, latest articles, FAQ
- **Case studies** (`/case-studies`) with headline result numbers, challenge / solution / results and client quote
- **A landing page for every specialty** (`/specialties/cardiology`, …) with professional default content you can override, for Google ranking
- Services overview + a dedicated SEO page for every service (`/services/<slug>`)
- Specialties, About (story, mission & vision, CEO message, leadership team, values, compliance)
- Blog / Insights with article pages and social sharing
- Careers with job openings and online applications (resume upload)
- Contact page with three modes: contact, **free audit** (`/contact?type=audit`) and **book a meeting** (`/contact?type=meeting`), with an optional Calendly / Cal.com booking calendar
- Privacy policy, Terms and HIPAA pages (editable)
- Optional floating WhatsApp button
- Cookie consent banner; Google Analytics only loads after the visitor accepts
- SEO: per-page titles and descriptions, Open Graph, `sitemap.xml`, `robots.txt`, structured data (Organization, Service, FAQ, Article, JobPosting), Google Analytics and Search Console fields

### Admin panel (`/admin`)
- **Appearance**: 7 professional color themes or your own brand colors, 5 font pairings, corner and button style, hero layout and tone, top bar on/off, with a live preview
- **Dashboard** with new leads, applications and quick links
- **Leads & enquiries**: status pipeline (New → Contacted → Qualified → Won/Lost), assign to a team member, "assigned to me" view, notes, search, CSV export
- **Job applications**: status, notes, private resume download, CSV export
- **Content editors** for services, case studies, specialties (with their own pages), blog posts (with scheduled publishing), job openings, team, testimonials, FAQs, key numbers, specialties, certifications and legal pages, with publish/draft switch, ordering, image upload and Markdown editor with preview
- **Media library** with drag-and-drop upload (images are resized and converted to WebP automatically)
- **Site settings**: company name, logo, phone, email, address, social links, all home page and About page text, SEO and analytics
- **Email & notifications**: automatic thank-you emails to people who submit the contact or job forms
- **Users**: administrators and editors; change password; **two-factor sign-in** with any authenticator app
- **Activity log**: who changed what and when, including sign-ins and failed sign-in attempts

### Security & reliability
- Passwords hashed with bcrypt; signed, HTTP-only, secure session cookies
- Optional two-factor sign-in (TOTP); changing a password or 2FA signs out all other devices
- Login rate limiting; spam honeypot and rate limiting on public forms
- Content-Security-Policy and other security headers; activity log of all admin actions
- Uploaded files are checked by their actual bytes (not just the extension); resumes are stored privately
- Security headers (HSTS, X-Frame-Options, nosniff, Referrer-Policy)
- Markdown content is escaped, so no script injection from content
- Database migrations run automatically on start; health check endpoint `/api/health`
- Daily backup script for the database and uploaded files

---

## Deploy on Vercel (quick prototype)

Vercel is the fastest way to get a live link. Images are stored in **Vercel Blob** and the database is **Neon Postgres**; both are added from the Vercel dashboard in a few clicks. (Vercel's free Hobby plan is for non-commercial use; a live company website needs the Pro plan, or use the VPS setup below.)

1. **Import the project:** go to [vercel.com/new](https://vercel.com/new), sign in with GitHub and import the `Mediqor` repository. Framework is detected as Next.js; leave the build settings as they are.
2. **Before clicking Deploy, add Environment Variables:**
   | Name | Value |
   |---|---|
   | `AUTH_SECRET` | a long random string (at least 32 characters) |
   | `ADMIN_EMAIL` | your admin email |
   | `ADMIN_PASSWORD` | a strong password (10+ characters) |
3. Click **Deploy**. The first deploy stops with *"DATABASE_URL is not set"* — that's expected, because the database isn't connected yet.
4. **Add the database:** Project → **Storage** → **Create Database** → **Neon (Postgres)** → connect it to the project (all environments). This adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED` automatically.
5. **Add image storage:** Project → **Storage** → **Create** → **Blob** → connect it to the project. This adds `BLOB_READ_WRITE_TOKEN`.
6. **Redeploy:** Project → **Deployments** → ⋯ on the latest → **Redeploy**. During the build, database tables are created and the first admin account and starter content are added.
7. Open your `*.vercel.app` link, then `/admin` to sign in.

Optional: set `SITE_URL` to your custom domain once you add one (Project → Settings → Domains), and the `SMTP_*` / `NOTIFY_EMAIL` variables for email notifications.

On Vercel, job-applicant resumes are stored privately in the database (max 4 MB), and large images are resized in the browser before upload.

---

## Deploy on a VPS (Ubuntu 22.04/24.04)

**Requirements:** a VPS with at least 2 GB RAM, a domain name, and SSH access.

### 1. Point your domain to the server
At your domain registrar, create two DNS **A records** pointing to your VPS IP address:
- `yourcompany.com`
- `www.yourcompany.com`

### 2. Install Docker on the server
```bash
curl -fsSL https://get.docker.com | sh
```

### 3. Upload the project
Copy this project folder to the server, for example to `/opt/medbill` (using `scp`, SFTP/FileZilla, or `git clone` if you push it to GitHub).

### 4. Configure
```bash
cd /opt/medbill
cp .env.production.example .env
nano .env
```
Fill in every value. Generate the secrets with:
```bash
openssl rand -hex 24      # for POSTGRES_PASSWORD
openssl rand -base64 48   # for AUTH_SECRET
```

### 5. Start
```bash
docker compose up -d --build
```
The first build takes a few minutes. Then open `https://yourcompany.com`. HTTPS certificates are issued automatically.

### 6. Sign in to the admin panel
Go to `https://yourcompany.com/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.
After the first sign-in you can remove `ADMIN_PASSWORD` from `.env` (the account is stored in the database). Change your password under **My account**.

### 7. Turn on two-factor sign-in
In the admin panel go to **My account → Set up two-factor sign-in** and scan the QR code with Google Authenticator, Microsoft Authenticator or Authy. Ask every admin user to do the same.

If someone loses their phone, reset their password and 2FA from the server:
```bash
docker compose exec app node scripts/create-admin.js their@email.com "NewStrongPassword" "Their Name"
```

### 8. Turn on daily backups
```bash
crontab -e
# add this line:
0 3 * * * cd /opt/medbill && ./scripts/backup.sh >> backups/backup.log 2>&1
```
Backups are saved in `/opt/medbill/backups` and kept for 14 days.

**Keep a copy off the server** (strongly recommended — if the server is lost, local backups are lost too):
```bash
curl https://rclone.org/install.sh | sudo bash
rclone config            # connect Google Drive, Backblaze B2, Amazon S3, Dropbox…
```
Then add the remote name to `.env`, for example `BACKUP_REMOTE=gdrive:medbill-backups`. Every daily backup is then also copied there and kept for 60 days.

Restore a backup:
```bash
./scripts/restore.sh backups/db_2026-01-01_0300.sql.gz backups/files_2026-01-01_0300.tar.gz
```

---

## Everyday operations

| Task | Command |
|---|---|
| See status | `docker compose ps` |
| View logs | `docker compose logs -f app` |
| Restart | `docker compose restart app` |
| Update after code changes | `docker compose up -d --build` |
| Create an admin / reset a password | `docker compose exec app node scripts/create-admin.js you@company.com "NewPassword123" "Your Name"` |
| Refresh the starter copy on an existing database | `npm run content:refresh` (preview) then `npm run content:refresh -- --apply` |
| Stop everything | `docker compose down` (data is kept) |

`npm run content:refresh` updates rows that still show the original demo text (service summaries, key numbers, draft case studies) to the newer, plainer wording. It only touches text that still matches the old demo copy, so anything you have edited by hand is left alone. Run it on the server, where `DATABASE_URL` is already set.

Data lives in Docker volumes (`pgdata` for the database, `appdata` for uploads and resumes) and survives restarts and updates.

### Recommended free extras
- **Cloudflare** (free plan): put your domain behind Cloudflare for extra speed and attack protection. Set SSL mode to *Full (strict)*.
- **Uptime monitoring**: create a free monitor at UptimeRobot or Better Stack for `https://yourcompany.com/api/health` so you are alerted if the site goes down.

### Email notifications (optional)
To get an email for every new lead or job application, fill in the `SMTP_*` and `NOTIFY_EMAIL` values in `.env` (works with Gmail app passwords, Zoho, Microsoft 365, Brevo and others), then run `docker compose up -d`. The same SMTP settings send the automatic thank-you emails, whose text you can edit in **Site settings → Email & notifications**.

---

## Before going live — checklist
- [ ] Company name, logo, phone, email and address (Admin → Site settings → Company & contact)
- [ ] Replace the example **key numbers** with your own verified figures (Admin → Key numbers)
- [ ] Choose your colors and hero layout (Admin → Appearance)
- [ ] Add **real** team members, testimonials and case studies and publish them (samples are saved as drafts)
- [ ] Turn on two-factor sign-in for every admin user
- [ ] Add your booking link (Calendly / Cal.com) under Site settings → Company & contact
- [ ] Review the **certifications**; only list ones you actually hold
- [ ] Publish real job openings (samples are saved as drafts)
- [ ] Have your lawyer review the Privacy Policy, Terms and HIPAA pages
- [ ] Add your Google Analytics ID and Search Console code (Admin → Site settings → SEO)
- [ ] Submit `https://yourcompany.com/sitemap.xml` in Google Search Console

---

## Local development
```bash
cp .env.example .env          # set DATABASE_URL to a local PostgreSQL
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev                   # http://localhost:3000
```

## Project structure
```
prisma/schema.prisma        Database tables
prisma/seed.ts              Starter content + first admin
src/app/(site)/             Public website pages
src/app/admin/              Admin panel pages and server actions
src/components/site/        Website components
src/components/admin/       Admin components
src/lib/settings-schema.ts  Editable site settings and their defaults
src/lib/resources.ts        Admin content editors configuration
src/app/globals.css         Website styles (colors at the top)
```
