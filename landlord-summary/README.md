# Landlord Background Summary Dashboard (MVP)

A web application that ingests tenant background reports, extracts key signals, and provides plain-English summaries for landlords. Built with Next.js 14, TypeScript, Prisma, and PostgreSQL.

## Features

- **Secure Consent Process**: Email-based consent requests with audit trails
- **Background Report Processing**: PDF upload and mock API integration
- **Intelligent Scoring**: Traffic-light system for identity, credit, criminal, eviction, and employment data
- **Plain-English Summaries**: Clear explanations with actionable insights
- **PDF Export**: Professional one-page summaries with appendix
- **Complete Audit Trail**: Full activity logging for compliance
- **Responsive UI**: Clean, accessible interface built with shadcn/ui

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Lucide React icons
- **Authentication**: NextAuth.js (Email + Google OAuth)
- **Backend**: Next.js API routes
- **Database**: PostgreSQL with Prisma ORM
- **PDF Generation**: @react-pdf/renderer
- **PDF Parsing**: pdf-parse (MVP implementation)
- **Testing**: Jest, React Testing Library, Playwright
- **Linting**: ESLint, Prettier

## Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone and install dependencies**:
   ```bash
   cd landlord-summary
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your database URL and auth secrets:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/landlord_summary"
   NEXTAUTH_SECRET="your-secret-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

3. **Set up the database**:
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Seed with test data
   npm run db:seed
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Visit the application**:
   - Main app: http://localhost:3000
   - Admin dashboard: http://localhost:3000/admin

## Usage

### Basic Workflow

1. **Sign In**: Use the dashboard to authenticate
2. **Create Screening**: Add tenant information and send consent request
3. **Tenant Consent**: Tenant clicks email link and provides consent
4. **Get Report**: Upload PDF or pull mock data for testing
5. **Review Summary**: View traffic-light assessments and explanations
6. **Export PDF**: Generate professional summary document

### Test Data

The seed script creates:
- Test user: `landlord@example.com`
- Sample properties in NY
- Pending and completed screenings
- Full audit trails

### Mock API

Two sample reports available:
- `/api/mock-report?id=sample1` - Mixed results (yellow/red flags)
- `/api/mock-report?id=sample2` - Clean results (all green)

## Development

### Database Management

```bash
# View data in Prisma Studio
npm run db:studio

# Reset database and reseed
npm run db:push --force-reset
npm run db:seed
```

### Testing

```bash
# Run unit tests
npm test

# Run unit tests in watch mode
npm test:watch

# Run end-to-end tests
npm run test:e2e
```

### Code Quality

```bash
# Lint code
npm run lint

# Format code (if Prettier is configured)
npm run format
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (public)/          # Public routes
│   ├── api/               # API routes
│   ├── dashboard/         # Authenticated dashboard
│   ├── screenings/        # Screening management
│   ├── consent/           # Tenant consent flow
│   └── admin/             # Admin interface
├── components/            # Reusable UI components
│   └── ui/               # shadcn/ui components
├── lib/                  # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   ├── prisma.ts         # Database client
│   ├── scoring.ts        # Business logic for assessments
│   ├── parsePdf.ts       # PDF parsing utilities
│   ├── pdf.ts            # PDF generation
│   ├── audit.ts          # Audit logging
│   └── email.ts          # Email utilities
└── types/                # TypeScript type definitions
```

## API Reference

### Core Endpoints

- `POST /api/screenings` - Create new screening
- `GET /api/screenings` - List user's screenings
- `GET /api/screenings/[id]` - Get screening details
- `POST /api/consent/accept` - Accept tenant consent
- `POST /api/reports/mock` - Fetch mock background report
- `GET /api/pdf/[id]` - Export screening summary PDF
- `GET /api/mock-report` - Get sample report data

### Authentication

All protected routes require authentication via NextAuth.js session.

## Configuration

### Scoring Rules

Configured in `src/lib/config.ts`:

- **Credit**: Green ≥700, Yellow 630-699, Red <630
- **Income Ratio**: Threshold 2.5x rent for green status
- **Criminal**: Red if recent (<3 years), Yellow if old (>3 years)
- **Evictions**: Red if within 7 years

### Email Settings

In development, emails are logged to console. For production, configure SMTP settings in `.env`:

```env
EMAIL_SERVER_HOST=smtp.example.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email
EMAIL_SERVER_PASSWORD=your-password
EMAIL_FROM=noreply@yourdomain.com
```

## Deployment

### Environment Variables

Required for production:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret for JWT signing
- `NEXTAUTH_URL` - Your domain URL
- `GOOGLE_CLIENT_ID` - Google OAuth (optional)
- `GOOGLE_CLIENT_SECRET` - Google OAuth (optional)

### Build and Deploy

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Testing

### Unit Tests

Located in `src/**/__tests__/` and `src/**/*.test.ts`:
- Scoring engine logic
- Utility functions
- Component behavior

### E2E Tests

Located in `tests/`:
- Landing page functionality
- API endpoint responses
- User workflows (smoke tests)

### Manual Testing

Use the admin dashboard at `/admin` for:
- Quick access to test scenarios
- System overview
- Sample data verification

## Compliance Notes

This MVP includes basic compliance features:

- **Consent Management**: Clear consent language and audit trails
- **Data Security**: Session-based authentication and secure API routes
- **Audit Logging**: Complete activity tracking
- **Disclaimers**: Appropriate legal disclaimers in UI and PDFs

⚠️ **Important**: This is an MVP for demonstration. For production use, ensure compliance with:
- Fair Credit Reporting Act (FCRA)
- Fair Housing Act
- State and local tenant screening laws
- Data privacy regulations (GDPR, CCPA, etc.)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## License

This project is for demonstration purposes. See LICENSE file for details.

## Support

For questions or issues:
- Check the admin dashboard at `/admin`
- Review test data in Prisma Studio
- Examine API responses in browser dev tools
- Check server logs for detailed error information