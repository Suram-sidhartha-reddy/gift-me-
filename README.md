# GiftMe

GiftMe is a simple MVP wishlist app built with Next.js, TypeScript, Tailwind CSS, Prisma, and SQLite.

## Features

- Mock OTP authentication using name + mobile number
- Automatically generated unique public usernames
- Public profile pages at `/u/username`
- Dashboard to add, edit, and delete wishlist items
- Gift claiming so visitors can hide claimed items from others
- SQLite database with Prisma ORM

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite

## Local setup

1. Install dependencies:

   `npm install`

2. Create your environment file:

   Copy `.env.example` to `.env`

3. Push the Prisma schema to SQLite:

   `npm run db:push`

4. Start the development server:

   `npm run dev`

5. Open `http://localhost:3000`

## Authentication flow

- Enter your name and mobile number on the login page
- GiftMe uses a mock OTP for development
- Use `123456` to complete sign up or sign in

## Project structure

- `app/` - pages and API routes
- `components/` - reusable UI components
- `lib/` - auth, validation, Prisma, and formatting helpers
- `prisma/` - database schema

## Notes

- Public profile links are copied from the dashboard
- Claimed items stay visible in the owner dashboard and are hidden on public pages
- Usernames are generated automatically from the name and kept unique