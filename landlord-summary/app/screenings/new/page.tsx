"use client";
import { useState } from "react";

export default function NewScreeningPage() {
  const [form, setForm] = useState({ applicantName: "", applicantEmail: "", propertyId: "", rentMonthly: 0, landlordId: "demo-landlord" });
  const [creating, setCreating] = useState(false);
  const [result, setResult] = useState<any>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    const res = await fetch("/api/screenings", { method: "POST", body: JSON.stringify(form) });
    const data = await res.json();
    setResult(data);
    setCreating(false);
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold mb-4">New Screening</h1>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm">Applicant Name</label>
          <input className="w-full border rounded px-3 py-2" value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm">Applicant Email</label>
          <input className="w-full border rounded px-3 py-2" type="email" value={form.applicantEmail} onChange={(e) => setForm({ ...form, applicantEmail: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm">Monthly Rent</label>
          <input className="w-full border rounded px-3 py-2" type="number" value={form.rentMonthly} onChange={(e) => setForm({ ...form, rentMonthly: Number(e.target.value) })} required />
        </div>
        <button disabled={creating} className="inline-flex items-center rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-60">{creating ? "Creating..." : "Invite for Consent"}</button>
      </form>

      {result && (
        <div className="mt-6 border rounded p-4">
          <div className="font-mono text-sm break-all">{JSON.stringify(result)}</div>
        </div>
      )}
    </main>
  );
}
