# GiftMe

GiftMe is a simple MVP wishlist app built with Next.js, TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

## Features

- Simple email login (name + email, no verification)
- Automatically generated unique public usernames
- Public profile pages at `/u/username`
- Dashboard to add, edit, and delete wishlist items
- Gift claiming so visitors can hide claimed items from others
- Product link previews for wishlist purchase links
- PostgreSQL database with Prisma ORM

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL

## Local setup

1. Install dependencies:

   `npm install`

2. Create your environment file:

   Copy `.env.example` to `.env`

3. Configure `DATABASE_URL` to a PostgreSQL database.

   Example:

   `DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/giftme"`

4. Run migrations:

   `npm run db:migrate:dev -- --name init`

5. Generate Prisma client (optional if migrate already ran):

   `npm run db:generate`

6. Start the development server:

   `npm run dev`

7. Open `http://localhost:3000`

## Authentication flow

- Enter your name and email on the login page
- `POST /api/auth/login` validates input and logs in existing users
- If the email does not exist, GiftMe creates the user and logs them in
- Session is stored in the existing HMAC-signed `giftme_session` cookie

## Supabase PostgreSQL setup

1. Create a Supabase project.
2. Open **Project Settings → Database** and copy the connection string.
3. Set `DATABASE_URL` in `.env` with the full Postgres URI.
4. Run:

   - `npm run db:migrate:dev -- --name init`
   - `npm run db:generate`

For production deployments, run:

- `npm run db:migrate:deploy`

## Deploy to Vercel

1. Import the repository into Vercel.
2. Add environment variables in Vercel project settings:

   - `DATABASE_URL`
   - `SESSION_SECRET`
   - `NEXT_PUBLIC_APP_URL` (your production domain)

3. Deploy.
4. After deployment, run migrations against production database:

   `npm run db:migrate:deploy`

## Project structure

- `app/` - pages and API routes
- `components/` - reusable UI components
- `lib/` - auth, validation, Prisma, and formatting helpers
- `prisma/` - database schema

## Notes

- Public profile links can be copied and shared via WhatsApp from the dashboard
- Claimed items stay visible in the owner dashboard and are hidden on public pages
- Usernames are generated automatically from the name and kept unique
- Session cookies are HMAC-signed and validated before session lookup

## Migration instructions

This project moved auth identity from `phone` to `email` on `User`.

Run:

- `npm run db:migrate:dev -- --name switch_user_phone_to_email`
- `npm run db:generate`

For production:

- `npm run db:migrate:deploy`