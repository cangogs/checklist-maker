@AGENTS.md

# Checklist Maker

## Status
- Project scaffolded with Next.js 16 (App Router, TypeScript, Tailwind CSS)
- All core pages, components, API routes, and seed scripts created
- Build passes with zero errors
- Pending: Supabase project creation, .env.local credentials, database seeding, deployment to VPS

## Tech Stack
- Next.js 16 (App Router, TypeScript, Tailwind CSS)
- Supabase (cloud Postgres, no auth yet)
- OpenAI API (gpt-4o-mini) for AI checklist generation
- VPS deployment (PM2 + Nginx)

## Key Directories
- `src/app/` - Pages and API routes
- `src/components/` - React components
- `src/lib/` - Supabase clients, OpenAI client, types
- `src/scripts/` - Database seed scripts
- `supabase-schema.sql` - Database schema

## Design
- Strictly black and white, minimalistic
- System font stack, no web fonts
