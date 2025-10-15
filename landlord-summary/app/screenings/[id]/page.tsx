import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function ScreeningDetail({ params }: { params: { id: string } }) {
  const s = await prisma.screening.findUnique({ where: { id: params.id }, include: { property: true } });
  if (!s) return <div className="p-6">Not found</div>;

  async function pullMock(formData: FormData) {
    "use server";
    const mockId = String(formData.get("mockId") || "sample1");
    const rentAmount = Number(formData.get("rentAmount") || 0);
    await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/reports/mock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ screeningId: s.id, mockId, rentAmount }),
    });
  }

  async function uploadPdf(formData: FormData) {
    "use server";
    const rentAmount = Number(formData.get("rentAmount") || 0);
    const file = formData.get("file") as File;
    const fd = new FormData();
    fd.set("file", file);
    fd.set("screeningId", s.id);
    fd.set("rentAmount", String(rentAmount));
    await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/reports/upload`, { method: "POST", body: fd });
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{s.applicantName}</h1>
        <Link href={`/api/pdf/${s.id}`} className="bg-gray-800 text-white px-3 py-1 rounded">Generate PDF</Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded p-4">
          <div className="font-semibold">Overview</div>
          <div>Status: {s.status}</div>
          {s.summaryJson && (
            <div className="mt-2">
              <div className="font-medium">Overall: {(s.summaryJson as any).overall}</div>
              <ul className="mt-1 text-sm list-disc ml-5">
                {Object.entries((s.summaryJson as any).sections).map(([k, v]: any) => (
                  <li key={k}>
                    <span className="font-medium capitalize">{k}</span>: {v.status} - {v.explanation}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="border rounded p-4 space-y-4">
          <form action={pullMock} className="space-y-2">
            <div className="font-semibold">Pull Mock Report</div>
            <input name="rentAmount" type="number" placeholder="Rent Amount" className="border p-2 w-full rounded" />
            <select name="mockId" className="border p-2 w-full rounded">
              <option value="sample1">Sample 1 (eviction + yellow credit)</option>
              <option value="sample2">Sample 2 (all green)</option>
            </select>
            <button className="bg-blue-600 text-white px-3 py-1 rounded" type="submit">Pull Mock Report</button>
          </form>

          <form action={uploadPdf} className="space-y-2">
            <div className="font-semibold">Upload Report PDF</div>
            <input type="number" name="rentAmount" placeholder="Rent Amount" className="border p-2 w-full rounded" />
            <input type="file" name="file" accept="application/pdf" className="border p-2 w-full rounded" />
            <button className="bg-gray-700 text-white px-3 py-1 rounded" type="submit">Upload PDF</button>
          </form>
        </div>
      </div>
    </div>
  );
}
