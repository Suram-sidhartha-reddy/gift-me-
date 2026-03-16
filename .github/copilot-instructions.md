# GiftMe project checklist

- [x] Verify that the copilot-instructions.md file in the .github directory is created.
- [x] Clarify project requirements.
- [x] Scaffold the project.
- [x] Customize the project.
- [x] Install required extensions. No extensions were required.
- [x] Compile the project.
- [x] Create and run task. Skipped because the standard npm scripts are sufficient for this project.
- [ ] Launch the project. Awaiting user confirmation for debug mode.
- [x] Ensure documentation is complete.

## Project summary

- Stack: Next.js App Router, TypeScript, Tailwind CSS, Prisma, SQLite.
- Authentication: mock OTP using phone number with `123456` for development.
- Core flows: landing page, login/signup, dashboard, public profile, wishlist CRUD, gift claiming.
- Validation: shared server-side validation for auth and wishlist forms.
- Database: Prisma schema with `User` and `WishlistItem` models.

## Validation status

- `npm install`
- `npm run db:push`
- `npm run build`
- `npm run lint`
