# Deployment Guide

## GitHub Repository
**URL:** https://github.com/neoassistant01-cloud/high-school-ad-ai  
**Branch:** main

---

## Option 1: Vercel Dashboard (Recommended)

1. Go to https://vercel.com and sign in
2. Click "Add New..." → "Project"
3. Import `neoassistant01-cloud/high-school-ad-ai` from GitHub
4. Add Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL` → your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your Supabase anon key
5. Click "Deploy"

**Deployment URL will be:** `https://high-school-ad-ai.vercel.app` (or custom)

---

## Option 2: Vercel CLI

```bash
cd /opt/openclaw/workspace/high-school-ad-ai
vercel login
vercel --prod
```

---

## Option 3: GitHub Actions (Auto-Deploy)

The repo has CI/CD workflows in `.github/workflows/ci.yml` that:
- Build & test on every push
- Auto-deploy to Vercel Preview on PRs
- Auto-deploy to Vercel Production on main branch push

**Required Vercel Secrets** (set in GitHub repo settings):
- `VERCEL_TOKEN` - Vercel access token
- `VERCEL_ORG_ID` - Your Vercel organization ID
- `VERCEL_PROJECT_ID` - Your Vercel project ID

---

## Database Setup

1. Create a Supabase project at https://supabase.com
2. Run `supabase/schema.sql` in the Supabase SQL editor
3. Add your Supabase credentials to Vercel environment variables

---

## Tech Stack
- Next.js 14 (App Router)
- TypeScript
- Supabase (PostgreSQL)
- Vercel (Hosting)
