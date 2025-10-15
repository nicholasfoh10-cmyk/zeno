export async function sendConsentEmail({ to, token, applicantName, landlordName }: { to: string; token: string; applicantName: string; landlordName: string; }) {
  const url = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/consent/${token}`;
  // Dev: log to console
  console.log("[EMAIL:CONSENT]", { to, subject: "Consent Request", url, applicantName, landlordName });
}
