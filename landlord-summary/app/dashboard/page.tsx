import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-4xl p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Link
          href="/screenings/new"
          className="inline-flex items-center rounded-md bg-black px-3 py-2 text-white hover:bg-gray-800"
        >
          New Screening
        </Link>
      </div>
      <p className="text-gray-600">No screenings yet. Start by inviting a tenant.</p>
    </main>
  );
}
