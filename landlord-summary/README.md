# Landlord Background Summary Dashboard (MVP)

A web application that ingests tenant background reports and provides clear, plain-English summaries for landlords.

## Features

- **Clear Traffic-Light Status**: Instant visual indicators for credit, criminal, eviction, and employment checks
- **Plain English Explanations**: No jargon, just clear insights about each applicant
- **Consent Tracking**: Built-in consent workflow with full audit logging
- **PDF Export**: Generate professional one-page summaries with full audit trail

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Lucide React
- **Authentication**: NextAuth with email + Google OAuth
- **Backend**: Next.js API routes
- **Database**: PostgreSQL via Prisma
- **PDF Generation**: @react-pdf/renderer
- **PDF Parsing**: pdf-parse (MVP)
- **Testing**: Playwright (E2E), Jest + React Testing Library (unit)

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- PostgreSQL database

### Installation

1. Clone the repository and install dependencies:

\`\`\`bash
cd landlord-summary
pnpm install
\`\`\`

2. Set up environment variables:

\`\`\`bash
cp .env.example .env
\`\`\`

Edit `.env` and update:
- `DATABASE_URL`: Your PostgreSQL connection string
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- Google OAuth credentials (optional for development)
- Email server settings (optional for development - will log to console)

3. Set up the database:

\`\`\`bash
pnpm db:push
pnpm db:seed
\`\`\`

4. Create uploads directory:

\`\`\`bash
mkdir -p uploads
\`\`\`

5. Start the development server:

\`\`\`bash
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Test Credentials

After seeding, you can use:
- Email: `landlord@example.com`

## Project Structure

\`\`\`
landlord-summary/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── auth/             # NextAuth
│   │   ├── screenings/       # Screening CRUD
│   │   ├── consent/          # Consent handling
│   │   ├── reports/          # Upload & mock reports
│   │   ├── pdf/              # PDF export
│   │   └── mock-report/      # Mock data endpoint
│   ├── dashboard/            # Dashboard page
│   ├── screenings/           # Screening pages
│   ├── consent/              # Consent page
│   └── auth/                 # Auth pages
├── components/               # React components
│   ├── ui/                   # shadcn/ui components
│   ├── StatusBadge.tsx
│   ├── SectionCard.tsx
│   └── AuditList.tsx
├── lib/                      # Utility libraries
│   ├── db.ts                 # Prisma client
│   ├── scoring.ts            # Scoring engine
│   ├── parsePdf.ts           # PDF parser
│   ├── email.ts              # Email utilities
│   ├── audit.ts              # Audit logging
│   └── pdf-export.tsx        # PDF generation
├── prisma/                   # Database
│   ├── schema.prisma         # Prisma schema
│   └── seed.ts               # Seed script
├── __tests__/                # Jest tests
└── e2e/                      # Playwright tests
\`\`\`

## Usage

### Creating a Screening

1. Sign in to your account
2. Click "New Screening" from the dashboard
3. Enter applicant information
4. Click "Create & Send Consent"
5. The applicant will receive a consent email

### Processing Reports

Once consent is granted, you can:
- **Upload a PDF**: Click "Upload PDF Report" and select a background check PDF
- **Use Mock Data**: Click "Mock Report (Good)" or "Mock Report (Issues)" for testing

The system will automatically:
1. Parse the report (if PDF) or use the JSON data
2. Apply scoring rules (credit, criminal, eviction, employment)
3. Generate a traffic-light summary
4. Display detailed explanations for each section

### Exporting Results

Click "Export PDF" to download a professional one-page summary with:
- Overall status
- Section-by-section breakdown
- Important disclaimers
- Audit timestamps

## Scoring Rules

### Identity
- 🟢 Green: Verified
- 🟡 Yellow: Partial match
- 🔴 Red: Mismatch

### Credit
- 🟢 Green: Score ≥700, no delinquencies
- 🟡 Yellow: Score 630-699 or 1-2 delinquencies
- 🔴 Red: Score <630 or ≥3 delinquencies

### Criminal
- 🟢 Green: No records
- 🟡 Yellow: Non-violent, >5 years old
- 🔴 Red: Violent or recent (<3 years)

### Evictions
- 🟢 Green: No evictions in last 7 years
- 🔴 Red: ≥1 eviction in last 7 years

### Employment
- 🟢 Green: Verified, income ≥2.5x rent
- 🟡 Yellow: Verified, income <2.5x rent
- 🔴 Red: Unverified

## Development

### Running Tests

\`\`\`bash
# Unit tests
pnpm test

# E2E tests
pnpm test:e2e
\`\`\`

### Database Commands

\`\`\`bash
# Push schema changes
pnpm db:push

# Run migrations
pnpm db:migrate

# Open Prisma Studio
pnpm db:studio

# Reset database
pnpm db:reset
\`\`\`

### Linting

\`\`\`bash
pnpm lint
\`\`\`

## API Endpoints

- `POST /api/screenings` - Create screening and send consent
- `GET /api/screenings` - List user's screenings
- `GET /api/screenings/:id` - Get screening details
- `POST /api/consent/accept` - Accept consent
- `POST /api/reports/upload` - Upload PDF report
- `POST /api/reports/mock` - Fetch mock report
- `GET /api/pdf/:id` - Export PDF summary
- `GET /api/mock-report` - Mock report data

## Environment Variables

See `.env.example` for all configuration options.

## Important Notes

### Legal Compliance

This is an MVP demonstration. In production:
- Implement proper FCRA compliance
- Add adverse action notice generation
- Include proper legal disclaimers
- Consult with legal counsel

### Security

- Never commit `.env` file
- Use strong secrets in production
- Implement rate limiting
- Add proper error handling
- Encrypt sensitive data

### MVP Limitations

- PDF parsing is basic (regex-based)
- No real background check API integration
- Email in development logs to console
- File uploads stored locally (use S3/similar in production)

## License

This is a demonstration project for educational purposes.

## Support

For questions or issues, contact ${CONFIG.supportEmail}
