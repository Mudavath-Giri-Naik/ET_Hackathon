# Digital Public Safety Intelligence Platform

ET AI Hackathon 2026 prototype for Problem Statement #6: Digital Public Safety.
India lost Rs 22,495 crore to cyber fraud in 2025, and the core gap is that
detection usually happens after money moves. This platform demonstrates a
real-time prevention layer that can analyze scam content, visualize linked fraud
entities, guide citizens, and map incident patterns before the harm is complete.

## Tech Stack

- Next.js App Router with TypeScript
- Tailwind CSS with shadcn-style local UI primitives
- Supabase Postgres, Auth, RLS, and SSR session handling
- Groq API model `llama-3.3-70b-versatile`
- LangChain JS prompt orchestration
- D3.js force-directed graph
- Leaflet and react-leaflet geospatial map
- npm package manager

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Fill `.env.local`:

   ```bash
   GROQ_API_KEY=
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   ```

3. In the Supabase SQL editor, run:

   ```bash
   supabase/schema.sql
   ```

4. In Supabase Auth settings, enable Email/Password and Google OAuth. Add this
   redirect URL to the allow list for local development:

   ```text
   http://localhost:3000/api/auth/callback
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

## What's Real vs What's Mocked

**Real:** Groq/Llama LLM reasoning, LangChain prompt flow, Supabase Auth,
Supabase Postgres persistence, Row Level Security policies, dashboard UI/UX,
graph transformation logic, D3 rendering, Leaflet map filters, and route
protection middleware.

**Mocked:** `fraud_records` and `crime_locations` seed data. In production these
would be live telecom, NCRB, bank, and payment-risk feeds. Voice-spoofing
detection is a roadmap item and is not implemented in this prototype.

## Architecture

Data layer: Supabase Postgres stores authenticated user logs and mock public
intelligence records with RLS.

AI reasoning layer: API routes call LangChain prompt templates backed by Groq
`llama-3.3-70b-versatile` for scam classification and citizen advisory flows.

Application layer: Next.js App Router serves protected dashboard pages, API
routes, Supabase Auth callback handling, and browser/server Supabase clients.

Hosting layer: The project is structured for Vercel deployment with environment
variables managed outside source control.

## Important Files

- `supabase/schema.sql`: tables, policies, grants, and seed inserts.
- `app/api/analyze-risk/route.ts`: scam risk classifier endpoint.
- `app/api/chatbot/route.ts`: citizen advisory endpoint.
- `app/api/fraud-network/route.ts`: graph data endpoint.
- `app/api/geo-crime/route.ts`: geospatial data endpoint.
- `middleware.ts`: protected `/dashboard/*` routes.
- `lib/supabase/*`: Supabase browser, server, and middleware clients.
- `lib/groq.ts` and `lib/prompts.ts`: LangChain/Groq setup and prompts.
