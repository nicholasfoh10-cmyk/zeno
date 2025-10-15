import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function DashboardPage() {
  const landlord = await prisma.landlord.findFirst({});
  const screenings = await prisma.screening.findMany({ where: { landlordId: landlord?.id }, orderBy: { createdAt: "desc" } });

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link href="/screenings/new" className="bg-blue-600 text-white px-4 py-2 rounded">New Screening</Link>
      </div>
      {screenings.length === 0 ? (
        <div className="text-gray-600">No screenings yet. Start by inviting a tenant.</div>
      ) : (
        <ul className="space-y-2">
          {screenings.map((s) => (
            <li key={s.id} className="border rounded p-3 flex justify-between">
              <div>
                <div className="font-medium">{s.applicantName}</div>
                <div className="text-sm text-gray-600">{s.status}</div>
              </div>
              <Link href={`/screenings/${s.id}`} className="text-blue-600">Open</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
