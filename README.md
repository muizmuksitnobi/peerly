# Peerly — Hyperlocal College Platform

A community platform for college students to post requests, find help, and make deals with peers.

## Features

- **Post Requests** — Share what you need or what you can offer
- **Browse & Filter** — Filter by category (Study, Buy/Sell, Services, Accommodation, Freelance)
- **Make Offers** — Respond to requests with your offer and price
- **Upvoting** — Upvote requests to surface the most needed ones
- **Real-time Chat** — Direct messaging between students
- **Authentication** — Secure sign-up and login via Supabase Auth

## Tech Stack

- **Next.js 15** (App Router)
- **React 19**
- **Supabase** (Auth + PostgreSQL database)
- **Tailwind CSS v4**
- **Zustand** (state management)
- **Framer Motion** (animations)
- **shadcn/ui** (component library)

## Getting Started

### 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration in `supabase/migrations/20240101_create_tables.sql`
3. Go to **Settings → API** and copy your project URL and anon key

### 2. Configure environment

```bash
cp .env.example .env.local
# Fill in your Supabase URL and anon key
```

### 3. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel (recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

### Other platforms

```bash
npm run build
npm start
```

## Database Setup

Run the SQL in `supabase/migrations/20240101_create_tables.sql` in your Supabase SQL Editor to create the required tables:
- `profiles` — User profiles
- `requests` — Community requests/offers
- `offers` — Responses to requests
- `conversations` — Chat conversations
- `messages` — Chat messages
