export const CONFIG = {
  incomeToRentThreshold: 2.5,
  scoring: { 
    creditGreen: 700, 
    creditYellowMin: 630 
  },
  supportEmail: process.env.SUPPORT_EMAIL || "support@example.com"
};