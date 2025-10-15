import { prisma } from "@/lib/db";

export default async function NewScreeningPage() {
  const landlord = await prisma.landlord.findFirst({});
  const properties = await prisma.property.findMany({ where: { landlordId: landlord?.id } });

  async function createScreening(formData: FormData) {
    "use server";
    const applicantEmail = String(formData.get("applicantEmail"));
    const applicantName = String(formData.get("applicantName"));
    const propertyId = String(formData.get("propertyId"));
    const rentAmount = Number(formData.get("rentAmount"));

    await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/screenings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicantEmail, applicantName, propertyId, landlordId: landlord?.id, rentAmount }),
    });
  }

  return (
    <div className="max-w-xl mx-auto p-6 space-y-4">
      <h1 className="text-xl font-semibold">New Screening</h1>
      <form action={createScreening} className="space-y-2">
        <label className="block">
          <span className="text-sm">Applicant Name</span>
          <input name="applicantName" className="border p-2 w-full rounded" required />
        </label>
        <label className="block">
          <span className="text-sm">Applicant Email</span>
          <input name="applicantEmail" type="email" className="border p-2 w-full rounded" required />
        </label>
        <label className="block">
          <span className="text-sm">Property</span>
          <select name="propertyId" className="border p-2 w-full rounded">
            {properties.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm">Rent Amount (monthly)</span>
          <input name="rentAmount" type="number" className="border p-2 w-full rounded" required />
        </label>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Invite for Consent</button>
      </form>
    </div>
  );
}
