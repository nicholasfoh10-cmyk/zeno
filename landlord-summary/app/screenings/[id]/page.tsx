"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { StatusBadge } from "@/components/StatusBadge";

export default function ScreeningDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/screenings/${id}`);
      const json = await res.json();
      setData(json);
    }
    load();
  }, [id]);

  async function pullMock(mockId?: string) {
    await fetch("/api/reports/mock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ screeningId: id, mockId }),
    });
    const res = await fetch(`/api/screenings/${id}`);
    setData(await res.json());
  }

  async function uploadPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("screeningId", String(id));
    fd.append("file", file);
    await fetch("/api/reports/upload", { method: "POST", body: fd });
    const res = await fetch(`/api/screenings/${id}`);
    setData(await res.json());
  }

  async function computeSummary() {
    await fetch("/api/summary/compute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ screeningId: id }),
    });
    const res = await fetch(`/api/screenings/${id}`);
    setData(await res.json());
  }

  if (!data) return <main className="p-8">Loading...</main>;

  const summary = data.summaryJson;

  return (
    <main className="mx-auto max-w-4xl p-8 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{data.applicantName}</h1>
          <p className="text-gray-600 text-sm">{data.applicantEmail}</p>
        </div>
        <div>{summary ? <StatusBadge status={summary.overall} /> : null}</div>
      </header>

      <div className="flex gap-2 items-center">
        <label className="rounded border px-3 py-2 cursor-pointer">
          <input type="file" accept="application/pdf" className="hidden" onChange={uploadPdf} />
          Upload Report PDF
        </label>
        <button onClick={() => pullMock("sampleGreen")} className="rounded bg-black px-3 py-2 text-white">Pull Mock Report</button>
        <button onClick={computeSummary} className="rounded border px-3 py-2">Generate Summary</button>
        <a href={`/api/pdf/${id}`} className="rounded border px-3 py-2">Generate PDF</a>
      </div>

      {summary ? (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(summary.sections).map(([k, v]) => (
            <div key={k} className="border rounded p-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold capitalize">{k}</h2>
                <StatusBadge status={v.status} />
              </div>
              <p className="text-sm text-gray-700">{v.explanation}</p>
            </div>
          ))}
        </section>
      ) : (
        <p className="text-gray-600">No summary yet.</p>
      )}

      <aside className="mt-6">
        <h3 className="font-semibold">Audit Log</h3>
        <ul className="text-sm text-gray-700 list-disc pl-4">
          {data.auditLogs?.map((l: any) => (
            <li key={l.id}>
              {l.createdAt}: {l.event}
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}
