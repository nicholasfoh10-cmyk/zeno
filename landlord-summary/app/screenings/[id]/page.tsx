"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { SectionCard } from "@/components/SectionCard";
import { AuditList } from "@/components/AuditList";
import {
  ArrowLeft,
  Upload,
  Download,
  FileJson,
  User,
  CreditCard,
  Shield,
  Home,
  Briefcase,
} from "lucide-react";

export default function ScreeningDetail() {
  const params = useParams();
  const [screening, setScreening] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [fetchingMock, setFetchingMock] = useState(false);

  useEffect(() => {
    loadScreening();
  }, []);

  async function loadScreening() {
    try {
      const res = await fetch(`/api/screenings/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setScreening(data);
      }
    } catch (err) {
      console.error("Failed to load screening:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("screeningId", params.id as string);

    try {
      const res = await fetch("/api/reports/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        await loadScreening();
      } else {
        alert("Failed to upload report");
      }
    } catch (err) {
      alert("Failed to upload report");
    } finally {
      setUploading(false);
    }
  }

  async function handleFetchMockReport(mockId: string) {
    setFetchingMock(true);
    try {
      const res = await fetch("/api/reports/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ screeningId: params.id, mockId }),
      });

      if (res.ok) {
        await loadScreening();
      } else {
        alert("Failed to fetch mock report");
      }
    } catch (err) {
      alert("Failed to fetch mock report");
    } finally {
      setFetchingMock(false);
    }
  }

  async function handleExportPDF() {
    window.open(`/api/pdf/${params.id}`, "_blank");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!screening) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p>Screening not found</p>
            <Link href="/dashboard">
              <Button className="mt-4">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const summary = screening.summaryJson;
  const hasReport = screening.status === "SUMMARY_READY";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">
                      {screening.applicantName}
                    </CardTitle>
                    <p className="text-gray-600 mt-1">
                      {screening.applicantEmail}
                    </p>
                    {screening.property && (
                      <p className="text-sm text-gray-500 mt-2">
                        Property: {screening.property.address1},{" "}
                        {screening.property.city}
                      </p>
                    )}
                  </div>
                  {summary?.overall && (
                    <StatusBadge status={summary.overall} />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      screening.status === "PENDING_CONSENT"
                        ? "bg-yellow-100 text-yellow-800"
                        : screening.status === "CONSENT_GRANTED"
                          ? "bg-blue-100 text-blue-800"
                          : screening.status === "SUMMARY_READY"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {screening.status.replace(/_/g, " ")}
                  </span>
                  {screening.consentAt && (
                    <span className="text-sm text-gray-500">
                      Consent granted{" "}
                      {new Date(screening.consentAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions Card */}
            {screening.status === "CONSENT_GRANTED" && !hasReport && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Attach Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <input
                      type="file"
                      id="file-upload"
                      accept=".pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <label htmlFor="file-upload">
                      <Button variant="outline" className="w-full" asChild>
                        <span>
                          <Upload className="h-4 w-4 mr-2" />
                          {uploading ? "Uploading..." : "Upload PDF Report"}
                        </span>
                      </Button>
                    </label>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-gray-500">Or</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleFetchMockReport("sample1")}
                      disabled={fetchingMock}
                    >
                      <FileJson className="h-4 w-4 mr-2" />
                      Mock Report (Good)
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleFetchMockReport("sample2")}
                      disabled={fetchingMock}
                    >
                      <FileJson className="h-4 w-4 mr-2" />
                      Mock Report (Issues)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Summary Sections */}
            {hasReport && summary && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">Background Summary</h2>
                  <Button onClick={handleExportPDF}>
                    <Download className="h-4 w-4 mr-2" />
                    Export PDF
                  </Button>
                </div>

                <div className="space-y-4">
                  <SectionCard
                    title="Identity Verification"
                    status={summary.sections.identity.status}
                    explanation={summary.sections.identity.explanation}
                    icon={<User className="h-5 w-5 text-blue-600" />}
                  />

                  <SectionCard
                    title="Credit History"
                    status={summary.sections.credit.status}
                    explanation={summary.sections.credit.explanation}
                    icon={<CreditCard className="h-5 w-5 text-green-600" />}
                  />

                  <SectionCard
                    title="Criminal Records"
                    status={summary.sections.criminal.status}
                    explanation={summary.sections.criminal.explanation}
                    icon={<Shield className="h-5 w-5 text-purple-600" />}
                  />

                  <SectionCard
                    title="Eviction History"
                    status={summary.sections.evictions.status}
                    explanation={summary.sections.evictions.explanation}
                    icon={<Home className="h-5 w-5 text-orange-600" />}
                  />

                  <SectionCard
                    title="Employment Verification"
                    status={summary.sections.employment.status}
                    explanation={summary.sections.employment.explanation}
                    icon={<Briefcase className="h-5 w-5 text-indigo-600" />}
                  />
                </div>

                {/* Important Notes */}
                <Card className="bg-yellow-50 border-yellow-200">
                  <CardHeader>
                    <CardTitle className="text-base">
                      Important Disclaimers
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-700">
                      {summary.notes.map((note: string, idx: number) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-yellow-600">•</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}

            {screening.status === "PENDING_CONSENT" && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-gray-600">
                    Waiting for applicant to provide consent. A consent request
                    has been sent to {screening.applicantEmail}.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <AuditList logs={screening.auditLogs || []} />
          </div>
        </div>
      </div>
    </div>
  );
}
