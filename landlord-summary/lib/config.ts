export const CONFIG = {
  incomeToRentThreshold: 2.5,
  scoring: {
    creditGreen: 700,
    creditYellowMin: 630,
    evictionYears: 7,
    criminalRecentYears: 3,
    criminalOldYears: 5,
  },
  supportEmail: "support@example.com",
  appName: "Landlord Background Summary",
} as const;
