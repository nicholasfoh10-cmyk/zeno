import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Landlord Background Summary",
  description:
    "Tenant screening made simple with clear, plain-English summaries of background reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
