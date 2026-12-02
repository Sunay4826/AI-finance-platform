# AI Finance Platform

[![CI](https://github.com/Sunay4826/AI-finance-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/Sunay4826/AI-finance-platform/actions/workflows/ci.yml)

A Next.js app with Clerk auth, Prisma + Postgres, and Tailwind. Track transactions, budgets, and get AI insights.

## Features

- Multiple accounts, income/expense tracking, category charts and a dashboard with savings rate
- **AI receipt scanner** (Google Gemini) that fills in amount, date, merchant and category
- **Ask about your money:** chat box that answers questions like "Where did most of my money go this month?" from your own data (falls back to a computed summary without an API key)
- **AI suggestions** per account (Gemini) with concrete steps and reminders
- Recurring transactions, monthly budget with email alerts and monthly reports (Inngest + Resend)
- **Subscriptions & bills finder:** spots repeating charges (same merchant, steady amount, weekly/monthly/quarterly/yearly cadence), shows the monthly and yearly cost and the next due date
- **Cash flow chart:** six months of income vs spending with net savings
- **Spending movers:** category changes vs the same days of last month
- **Export transactions to CSV** (spreadsheet-formula safe)
- Clerk authentication and Arcjet rate limiting; unit-tested insight helpers and CI

## Quick start

1. Clone and install
```bash
npm ci
```

2. Create `.env` (see variables below)

3. Setup database
```bash
npx prisma generate
npx prisma migrate deploy
```

4. Run locally
```bash
npm run dev
```
App runs on http://localhost:3000

### Make sure to create a `.env` file with following variables -

```
DATABASE_URL=
DIRECT_URL=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

GEMINI_API_KEY=
GEMINI_MODEL=          # optional, defaults to gemini-2.0-flash

RESEND_API_KEY=

ARCJET_KEY=
```

## Deploy

### Recommended: Vercel (Best for this app)

**With GitHub Actions:**
1. Create project on [vercel.com](https://vercel.com)
2. Add environment variables in Vercel dashboard
3. Get tokens from Vercel Project Settings → General
4. Add GitHub secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
5. Push to `main` - auto deploys via GitHub Actions

**Alternative:** GitHub Pages (Limited - see deployment docs)
- ⚠️ Static export only - many features won't work
- No database, authentication, or API routes
- Not recommended for this app

**📖 Need detailed steps?** → See [STEPS_FOR_DEPLOYMENT.md](./STEPS_FOR_DEPLOYMENT.md)  
**📚 Full deployment guide** → [DEPLOYMENT.md](./DEPLOYMENT.md)

## Useful commands

- Test: `npm test`
- Build: `npm run build`
- Start: `npm start`
- Lint: `npm run lint`
- Migrate (prod): `npx prisma migrate deploy`

## Notes

- Clerk URLs are already set to in-app routes: `/sign-in`, `/sign-up`
- Optional: `RESEND_API_KEY` for emails, `ARCJET_KEY` for rate limiting, `GEMINI_API_KEY` for AI features (receipt scanner, suggestions, chat)
