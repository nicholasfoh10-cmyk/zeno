import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold">Landlord Background Summary</h1>
        <p className="text-gray-600 mt-2">
          Simple, plain-English summaries of tenant background reports.
        </p>
      </header>
      <div className="space-x-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}
