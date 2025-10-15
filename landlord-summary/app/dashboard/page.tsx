import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Plus, FileText } from "lucide-react";

async function getScreenings() {
  try {
    const res = await fetch(
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/screenings`,
      {
        cache: "no-store",
      }
    );
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export default async function Dashboard() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  const screenings = await getScreenings();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{session.user.email}</span>
            <Link href="/screenings/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Screening
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {screenings.length === 0 ? (
          <Card className="max-w-2xl mx-auto mt-12">
            <CardContent className="pt-12 pb-12 text-center">
              <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h2 className="text-xl font-semibold mb-2">No screenings yet</h2>
              <p className="text-gray-600 mb-6">
                Start by inviting a tenant to begin the screening process.
              </p>
              <Link href="/screenings/new">
                <Button size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Screening
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Your Screenings</h2>
              <span className="text-sm text-gray-600">
                {screenings.length} total
              </span>
            </div>

            <div className="grid gap-4">
              {screenings.map((screening: any) => {
                const summaryJson = screening.summaryJson;
                const overallStatus = summaryJson?.overall || null;

                return (
                  <Link
                    key={screening.id}
                    href={`/screenings/${screening.id}`}
                  >
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle>{screening.applicantName}</CardTitle>
                            <CardDescription>
                              {screening.applicantEmail}
                            </CardDescription>
                            {screening.property && (
                              <p className="text-sm text-gray-500 mt-1">
                                {screening.property.address1},{" "}
                                {screening.property.city}
                              </p>
                            )}
                          </div>
                          {overallStatus && (
                            <StatusBadge status={overallStatus} />
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm">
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
                          <span className="text-gray-500">
                            Created{" "}
                            {new Date(screening.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
