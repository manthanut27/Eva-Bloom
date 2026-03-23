# 11 — Environment & DevOps

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

---

## 1. Environments

| Environment | Purpose | Frontend URL | Backend URL | DB |
|-------------|---------|-------------|-------------|-----|
| Development | Local coding | localhost:5173 | localhost:3000 | Supabase dev project |
| Staging | Pre-launch testing | Vercel preview URL | Render preview | Supabase staging |
| Production | Live site | evabloom.in (custom) | api.evabloom.in | Supabase production |

---

## 2. Local Development Setup

### Prerequisites
```cmd
node -v     # must be v18+ (v20 LTS recommended)
npm -v      # comes with Node.js
git --version
```

### Start Backend
```cmd
cd "Eva bloom\server"
npm install          # first time only
npx prisma generate  # first time only
npx prisma migrate dev --name init   # first time only
npm run dev          # starts on port 3000 with nodemon
```

### Start Frontend
```cmd
cd "Eva bloom\client"
npm install          # first time only
npm run dev          # starts on port 5173
```

### Verify Both Running
- Frontend: http://localhost:5173
- Backend: http://localhost:3000/api/health
- DB browser: `npm run db` (opens Prisma Studio on port 5555)

### Vite Proxy
`vite.config.js` proxies `/api` calls to `http://localhost:3000` in development:
```javascript
server: {
  proxy: {
    '/api': { target: 'http://localhost:3000', changeOrigin: true }
  }
}
```
So frontend can call `/api/products` without CORS issues in dev.

---

## 3. Environment Variables

### Backend — `server/.env`

```env
# ── Database ──────────────────────────────────────────────────────
# From: Supabase → Settings → Database → Connection string
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"

# ── Supabase ──────────────────────────────────────────────────────
# From: Supabase → Settings → API
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ── Razorpay ─────────────────────────────────────────────────────
# From: Razorpay → Settings → API Keys
# Use rzp_test_* for development, rzp_live_* for production
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# ── Resend ────────────────────────────────────────────────────────
# From: resend.com → API Keys
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@evabloom.in

# ── Upstash Redis ─────────────────────────────────────────────────
# From: console.upstash.com → Database → REST API tab
UPSTASH_REDIS_REST_URL=https://xxxx-xxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=AXxxxxxxxxxxxxxxxxxxxxxxxx

# ── App ───────────────────────────────────────────────────────────
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=replace_this_with_64_random_characters_minimum
```

### Frontend — `client/.env`

```env
# ── Backend API ───────────────────────────────────────────────────
VITE_API_URL=http://localhost:3000

# ── Supabase ──────────────────────────────────────────────────────
# From: Supabase → Settings → API (use anon/public key — NOT service role)
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ── Razorpay ─────────────────────────────────────────────────────
# Public key only — secret key NEVER goes in frontend
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxx
```

### Security Rules for .env
- NEVER commit `.env` files — they are in `.gitignore`
- `.env.example` IS committed — contains placeholder values only
- `SUPABASE_SERVICE_ROLE_KEY` NEVER goes in frontend (has full DB access)
- `RAZORPAY_KEY_SECRET` NEVER goes in frontend
- Production secrets stored ONLY in Vercel and Render dashboards

---

## 4. GitHub Actions CI/CD

### Frontend Pipeline — `.github/workflows/frontend.yml`

```yaml
name: Frontend CI/CD

on:
  push:
    branches: [main]
    paths: ['client/**']
  pull_request:
    branches: [main]
    paths: ['client/**']

jobs:
  lint-and-build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: client

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: client/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Build
        run: npm run build
        env:
          VITE_API_URL: ${{ secrets.VITE_API_URL }}
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
          VITE_RAZORPAY_KEY_ID: ${{ secrets.VITE_RAZORPAY_KEY_ID }}

  # Vercel deploys automatically on push to main via Vercel GitHub integration
  # No explicit deploy step needed here
```

### Backend Pipeline — `.github/workflows/backend.yml`

```yaml
name: Backend CI

on:
  push:
    branches: [main]
    paths: ['server/**']
  pull_request:
    branches: [main]
    paths: ['server/**']

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: server

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: server/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Generate Prisma client
        run: npx prisma generate

      - name: Lint
        run: npm run lint

      - name: Run tests
        run: npm test
        env:
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}

  health-check:
    needs: lint-and-test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Wait for Render deploy
        run: sleep 60

      - name: Health check
        run: |
          STATUS=$(curl -s -o /dev/null -w "%{http_code}" ${{ secrets.BACKEND_URL }}/api/health)
          if [ "$STATUS" != "200" ]; then
            echo "Health check failed with status $STATUS"
            exit 1
          fi
          echo "Health check passed"
```

---

## 5. Vercel Deployment (Frontend)

### Setup
1. Go to vercel.com → New Project → Import from GitHub
2. Select the repo → set Root Directory to `client`
3. Framework preset: **Vite**
4. Add all `VITE_*` environment variables in Vercel dashboard

### Environment Variables in Vercel
Set these in: Project → Settings → Environment Variables

| Variable | Environment |
|----------|-------------|
| `VITE_API_URL` | Production: `https://api.evabloom.in` |
| `VITE_SUPABASE_URL` | All environments |
| `VITE_SUPABASE_ANON_KEY` | All environments |
| `VITE_RAZORPAY_KEY_ID` | Production: live key. Preview: test key |

### Custom Domain
1. Vercel → Project → Domains → Add `evabloom.in`
2. Copy the Vercel DNS records
3. Add them in Cloudflare DNS (see section 7)

---

## 6. Render Deployment (Backend)

### Setup
1. Go to render.com → New Web Service → Connect GitHub
2. Select repo → set Root Directory to `server`
3. Build command: `npm install && npx prisma generate`
4. Start command: `npm start`
5. Environment: Node

### Environment Variables in Render
Set all `server/.env` variables in: Service → Environment → Add Environment Variable

| Key note | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | `https://evabloom.in` |
| `DATABASE_URL` | Supabase pooler URL (port 6543) |
| `DIRECT_URL` | Supabase direct URL (port 5432) |

### Auto-Deploy
Render auto-deploys when `main` branch is pushed. No manual steps needed.

### Free Tier Note
Render free tier spins down after 15 minutes of inactivity. Upgrade to Starter ($7/mo) for always-on production service before launch.

---

## 7. Cloudflare Setup

### DNS Configuration
1. Purchase domain from any registrar
2. Add site to Cloudflare (free plan)
3. Update nameservers at your registrar to Cloudflare's nameservers
4. In Cloudflare DNS, add:

```
Type  Name     Content                     Proxy
A     @        76.76.21.21 (Vercel IP)     Yes (orange cloud)
CNAME www      cname.vercel-dns.com         Yes
CNAME api      [your-render-service].onrender.com  Yes
```

5. Vercel and Render automatically provision SSL certificates

### Cloudflare Settings
- **SSL/TLS:** Full (strict)
- **Always Use HTTPS:** On
- **Auto Minify:** JS + CSS + HTML
- **Browser Cache TTL:** 4 hours

---

## 8. Supabase Production Checklist

Before going live on production Supabase project:

```sql
-- 1. Enable RLS on all tables
ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses      ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders         ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews        ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists      ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications  ENABLE ROW LEVEL SECURITY;

-- 2. GIN index (if not already created by migration)
CREATE INDEX IF NOT EXISTS products_search_idx ON products USING GIN(search_vector);

-- 3. Search vector trigger
-- (see 05-database-schema.md section 6 for full trigger SQL)
```

---

## 9. Production Migration Command

**Never run `migrate dev` on production.** Use:

```cmd
cd server
npx prisma migrate deploy
```

This applies pending migrations without resetting data.

---

## 10. Monitoring & Logs

### Development
- Backend logs: console output in terminal running `npm run dev`
- DB queries: visible in terminal when `NODE_ENV=development` (Prisma log level)
- Prisma Studio: `npm run db` → visual DB browser on localhost:5555

### Production (v1 — manual monitoring)
- Render logs: Service → Logs tab (last 7 days)
- Vercel logs: Project → Functions → Logs
- Supabase logs: Dashboard → Logs → API/DB logs

### Production (Phase 2 — after Sentry added)
- Error alerts via Sentry email notifications
- Frontend + backend errors captured with stack traces
