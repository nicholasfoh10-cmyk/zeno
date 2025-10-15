"use client";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function ConsentPage() {
  const { token } = useParams<{ token: string }>();
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/consent/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, name, dob }),
    });
    const data = await res.json();
    if (res.ok) setStatus("Consent recorded. You may close this page.");
    else setStatus(data.error || "Error");
  }

  return (
    <main className="mx-auto max-w-xl p-8 space-y-4">
      <h1 className="text-2xl font-semibold">Consent</h1>
      <p className="text-gray-700">
        I, {""}
        <span className="font-semibold">{name || "<your name>"}</span>, consent to the landlord requesting and viewing a background report about me.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-sm">Your full name</label>
          <input className="w-full border rounded px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm">Date of birth</label>
          <input className="w-full border rounded px-3 py-2" placeholder="YYYY-MM-DD" value={dob} onChange={(e) => setDob(e.target.value)} required />
        </div>
        <button className="inline-flex items-center rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800">I agree</button>
      </form>
      {status && <p className="text-sm text-gray-700">{status}</p>}
    </main>
  );
}
