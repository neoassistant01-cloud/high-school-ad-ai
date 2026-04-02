# High School AD AI 🎯

AI-powered management system for High School Athletic Directors. Built for Apple Valley Athletics (Cory's program), with MSHSL & PIRL compliance built in.

## Features

- **📊 Dashboard** - Key metrics: athletes, sports, upcoming events, budget status, messages
- **🤖 AI Assistant** - Ask questions about rosters, schedules, eligibility, budgets
- **🏃 Athletes** - Full roster management with sport assignments
- **⚽ Sports** - Program overview by season with roster counts
- **✅ Eligibility** - MSHSL compliance tracking and status
- **📅 Schedule** - Games, practices, tournaments with list/calendar views
- **💰 Budget** - Request tracking and approval workflow
- **✉️ Messages** - Coach communications with priority levels

## Quick Start

```bash
cd /root/.openclaw/workspace/saas-builds/high-school-ad-ai
pnpm dev
```

Open http://localhost:3000

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Mock data (ready for Supabase integration)

## Current Data (Mock)

- 8 athletes across 16 sports
- Sample schedule with games/practices
- Budget items for fall/winter 2024-25
- MSHSL compliance rules pre-loaded

## Next Steps

- [ ] Connect to Supabase for real data
- [ ] Add real AI backend (OpenAI integration)
- [ ] Implement MSHSL/PIRL API integration
- [ ] Add parent/student portal
- [ ] Mobile responsive improvements

---

Built for Cory's athletic program at Apple Valley High School 🏈
