# Quick Start Guide

Get the Landlord Background Summary Dashboard running in 5 minutes.

## Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)
- PostgreSQL database running locally or accessible remotely

## Step-by-Step Setup

### 1. Install Dependencies

\`\`\`bash
cd landlord-summary
pnpm install
\`\`\`

### 2. Configure Database

**Option A: Local PostgreSQL**

Ensure PostgreSQL is running locally, then update `.env`:

\`\`\`env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/landlord_summary?schema=public"
\`\`\`

**Option B: Docker PostgreSQL**

\`\`\`bash
docker run --name landlord-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
\`\`\`

### 3. Set Up Database Schema

\`\`\`bash
# Push schema to database
pnpm db:push

# Seed with test data
pnpm db:seed
\`\`\`

### 4. Create Uploads Directory

\`\`\`bash
mkdir -p uploads
\`\`\`

### 5. Start Development Server

\`\`\`bash
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Test the Application

### Login

1. Go to http://localhost:3000
2. Click "Sign In"
3. Use email: **landlord@example.com**
4. Check your terminal for the magic link (in development, it's logged to console)
5. Click the link to complete sign-in

### Explore Seeded Data

After seeding, you'll have 4 test screenings:

1. **John Pending** - Awaiting consent
2. **Jane Consented** - Consent granted, ready for report
3. **Alice Green** - Complete with GREEN overall status
4. **Bob Issues** - Complete with RED overall status (eviction)

### Try the Workflow

1. **Create a new screening**:
   - Click "New Screening"
   - Enter applicant details
   - Click "Create & Send Consent"
   - Check terminal for the consent email

2. **View existing screening**:
   - Click on "Alice Green" or "Bob Issues"
   - See the traffic-light summary
   - Review each section (Identity, Credit, Criminal, Evictions, Employment)

3. **Test mock reports**:
   - Click on "Jane Consented"
   - Click "Mock Report (Good)" or "Mock Report (Issues)"
   - Watch the summary generate instantly

4. **Export PDF**:
   - On any completed screening, click "Export PDF"
   - Download opens automatically

## Common Issues

### Database Connection Error

Ensure PostgreSQL is running and credentials in `.env` are correct:

\`\`\`bash
# Test connection
psql postgresql://postgres:postgres@localhost:5432/postgres
\`\`\`

### Port 3000 Already in Use

Change the port:

\`\`\`bash
PORT=3001 pnpm dev
\`\`\`

### Prisma Client Issues

Regenerate the Prisma client:

\`\`\`bash
pnpm prisma generate
\`\`\`

## Next Steps

- **Add Google OAuth**: Get credentials from Google Cloud Console and update `.env`
- **Configure Email**: Set up SMTP settings for real email delivery
- **Customize Scoring**: Edit `lib/scoring.ts` to adjust rules
- **Add Properties**: Create properties in the database via Prisma Studio (`pnpm db:studio`)

## Development Commands

\`\`\`bash
pnpm dev          # Start dev server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm test         # Run Jest tests
pnpm test:e2e     # Run Playwright tests
pnpm db:studio    # Open Prisma Studio
pnpm db:reset     # Reset database (warning: deletes all data)
\`\`\`

## Support

See the main [README.md](./README.md) for full documentation.
