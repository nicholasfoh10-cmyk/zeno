import { prisma } from "@/lib/db";

export default async function AdminPage() {
  const users = await prisma.user.findMany({ include: { landlords: true } });
  const screenings = await prisma.screening.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Admin</h1>
      <section>
        <h2 className="font-semibold">Users</h2>
        <ul className="list-disc ml-6">
          {users.map((u) => (
            <li key={u.id}>{u.email}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-semibold">Screenings</h2>
        <ul className="space-y-1">
          {screenings.map((s) => (
            <li key={s.id} className="border rounded p-3">
              <div className="font-medium">{s.applicantName}</div>
              <div className="text-sm text-gray-600">{s.status}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
