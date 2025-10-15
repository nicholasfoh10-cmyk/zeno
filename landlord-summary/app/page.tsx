import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="p-10 space-y-6">
      <h1 className="text-3xl font-bold">Landlord Background Summary</h1>
      <p className="text-gray-700 max-w-xl">
        Upload or fetch a tenant background report and get a plain-English summary with traffic-light statuses. Export a clean PDF and keep an audit trail.
      </p>
      <div className="space-x-3">
        <Link href="/api/auth/signin" className="bg-blue-600 text-white px-4 py-2 rounded">Sign in</Link>
        <Link href="/dashboard" className="px-4 py-2 border rounded">Go to Dashboard</Link>
      </div>
    </main>
  );
}
