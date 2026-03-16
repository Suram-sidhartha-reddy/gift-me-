# GiftMe - Codebase Summary

### Stack
| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| ORM | Prisma 6 |
| Database | PostgreSQL |
| Auth | Custom HMAC-signed cookie sessions |

---

### Database — `prisma/schema.prisma`
Two models:
- **`User`** — `id`, `name`, `email` (unique), `username` (unique), `createdAt`
- **`WishlistItem`** — `id`, `userId`, `itemName`, `purchaseLink?`, `priceRange?`, `previewTitle?`, `previewImage?`, `previewPrice?`, `priority` (`LOW/MEDIUM/HIGH`), `claimed`, `createdAt`

---

### Library helpers — `lib/`
| File | Responsibility |
|---|---|
| `lib/auth.ts` | Session tokens (HMAC-SHA256), cookie set/clear, `getSessionUser()` |
| `lib/linkPreview.ts` | Best-effort metadata extraction (title/image/price) for product links |
| `lib/prisma.ts` | Singleton `PrismaClient` (dev-safe global) |
| `lib/validation.ts` | Zod schemas for auth (`emailLoginSchema`) and wishlist (`wishlistItemSchema`) |
| `lib/usernames.ts` | Auto-generate unique username from name slug |
| `lib/wishlist.ts` | Shared `WishlistItemView` type, `formatWishlistItem()`, priority helpers |

---

### API routes — `app/api/`
| Route | Method | Purpose |
|---|---|---|
| `/api/auth/login` | POST | Validate name/email, create-or-login user, set session cookie |
| `/api/auth/logout` | GET | Clear session cookie, redirect to `/` |
| `/api/wishlist` | GET / POST | List or create items for current user |
| `/api/wishlist/[id]` | PUT / DELETE | Edit or delete an owned item |
| `/api/claim/[id]` | POST | Atomically claim an unclaimed item |

---

### Pages — `app/`
| Route | File | Type |
|---|---|---|
| `/` | `app/page.tsx` | Landing page (dynamic, shows CTA based on session) |
| `/login` | `app/login/page.tsx` | Auth page (redirects to dashboard if logged in) |
| `/dashboard` | `app/dashboard/page.tsx` | Protected dashboard (redirects to login if out) |
| `/u/[username]` | `app/u/[username]/page.tsx` | Public profile page |
| `/_not-found` | `app/not-found.tsx` | Custom 404 |

---

### Components — `components/`
| Component | Mode | Notes |
|---|---|---|
| `Navbar.tsx` | Server | Session-aware nav links |
| `LoginForm.tsx` | Client | Simple name + email login form |
| `DashboardShell.tsx` | Client | Dashboard state, stats, add/edit/delete wiring |
| `AddItemModal.tsx` | Client | Create and edit modal form |
| `WishlistItemCard.tsx` | Client | Works in `dashboard` or `public` mode |
| `ProfileHeader.tsx` | Server | Username, name, available item count |
| `PublicWishlist.tsx` | Client | Renders public items, removes claimed ones client-side |

---

### Auth flow
1. User enters name + email → `POST /api/auth/login` validates input
2. API finds user by email; if missing, creates user with a unique username
3. API sets HMAC-signed `giftme_session` cookie (30-day)
4. All protected routes/pages call `getSessionUser()` which reads, verifies, and resolves the cookie to a `User`
