# High School Athletic Director AI Assistant

A Next.js 14 + TypeScript application to help high school athletic directors manage their programs more effectively.

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
npm run dev
```

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (from API settings) |

## Database Setup

1. Create a Supabase project at https://supabase.com
2. Run `supabase/schema.sql` in the Supabase SQL editor
3. Copy your project URL and anon key to `.env.local`

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Deployment**: Vercel / Railway

## Project Structure

```
src/
├── app/              # Next.js App Router pages
├── lib/              # Utilities & clients
│   └── supabase.ts   # Supabase client
├── components/       # React components
└── styles/          # Global styles
supabase/
├── schema.sql        # Database schema
└── docker-compose.yml  # Local Docker setup
.github/
└── workflows/ci.yml # CI/CD pipeline
```

## Deployment

### Vercel (Recommended)
Connect your GitHub repo to Vercel. Add environment variables in Vercel dashboard.

### Railway
```bash
railway init
railway up
```

## Development

```bash
npm run dev    # Start dev server
npm run build  # Production build
npm run lint   # Run ESLint
```
