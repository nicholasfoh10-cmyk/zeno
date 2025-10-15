# Landlord Background Summary Dashboard

A web application that ingests tenant background reports (PDF or JSON), extracts key signals, and shows plain-English summaries for landlords. Includes PDF export, consent logging, and audit trails.

## Features

- **Smart Analysis**: Automatically extract key signals from background reports
- **Traffic Light Status**: Clear GREEN/YELLOW/RED indicators with explanations
- **PDF Export**: Generate professional one-page PDF summaries
- **Consent Management**: Secure consent token flow for applicants
- **Audit Trail**: Complete logging for compliance
- **Mock Data**: Built-in sample reports for testing

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Lucide React
- **Authentication**: NextAuth with email + Google
- **Database**: PostgreSQL with Prisma ORM
- **PDF Generation**: @react-pdf/renderer
- **Testing**: Jest, React Testing Library

## Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd landlord-summary
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your database URL and NextAuth configuration:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/landlord_summary"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

4. Set up the database:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### For Landlords

1. **Sign In**: Use email or Google authentication
2. **Create Screening**: Enter applicant details and property information
3. **Send Consent**: System sends email to applicant with consent link
4. **Upload Report**: Once consent is granted, upload PDF or use mock data
5. **View Summary**: See traffic-light status with plain-English explanations
6. **Export PDF**: Generate professional summary for records

### For Applicants

1. **Receive Email**: Get consent request from landlord
2. **Click Link**: Follow consent link in email
3. **Provide Consent**: Enter name and optional date of birth
4. **Confirmation**: Landlord is notified of consent

## API Endpoints

- `POST /api/screenings` - Create new screening
- `GET /api/screenings` - List user's screenings
- `GET /api/screenings/[id]` - Get specific screening
- `POST /api/consent/accept` - Accept consent
- `POST /api/reports/mock` - Fetch mock report
- `GET /api/mock-report` - Get mock report data
- `GET /api/pdf/[id]` - Export PDF summary

## Scoring Rules

### Identity
- **GREEN**: Verified (name, DOB match records)
- **RED**: Verification failed

### Credit
- **GREEN**: Score ≥700
- **YELLOW**: Score 630-699 or 1-2 delinquencies
- **RED**: Score <630 or ≥3 delinquencies

### Criminal
- **GREEN**: No records or all >3 years old
- **YELLOW**: Non-violent records <3 years old
- **RED**: Violent or recent records

### Evictions
- **GREEN**: No records
- **RED**: Any records in last 7 years

### Employment
- **GREEN**: Verified with income ≥2.5x rent
- **YELLOW**: Verified but income <2.5x rent
- **RED**: Not verified

## Development

### Running Tests

```bash
npm test
npm run test:watch
```

### Database Management

```bash
# Generate Prisma client
npm run db:generate

# Push schema changes
npm run db:push

# Seed with test data
npm run db:seed
```

### Code Quality

```bash
# Lint code
npm run lint

# Type check
npx tsc --noEmit
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── screenings/        # Screening pages
│   └── consent/           # Consent pages
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── StatusBadge.tsx   # Status indicator
│   ├── SectionCard.tsx   # Summary section card
│   └── AuditList.tsx     # Audit log display
├── lib/                  # Utility libraries
│   ├── config.ts         # Configuration
│   ├── prisma.ts         # Database client
│   ├── scoring.ts        # Scoring engine
│   ├── parsePdf.ts       # PDF parsing
│   ├── email.ts          # Email utilities
│   └── pdf.ts            # PDF generation
└── __tests__/            # Test files
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or support, please contact support@example.com.
