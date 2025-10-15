import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Shield, FileText, Download } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold">Landlord Background Summary</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/signin">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/signin">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Tenant Screening Made Simple
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Get clear, plain-English summaries of tenant background reports. Make
          informed decisions with confidence.
        </p>
        <Link href="/auth/signin">
          <Button size="lg" className="text-lg px-8">
            Start Screening Now
          </Button>
        </Link>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything You Need for Tenant Screening
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="pt-6">
              <CheckCircle className="h-10 w-10 text-green-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                Clear Traffic-Light Status
              </h3>
              <p className="text-sm text-gray-600">
                Instant visual indicators for credit, criminal, eviction, and
                employment checks.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <FileText className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                Plain English Explanations
              </h3>
              <p className="text-sm text-gray-600">
                No jargon. Just clear, actionable insights about each applicant.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Shield className="h-10 w-10 text-purple-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Consent Tracking</h3>
              <p className="text-sm text-gray-600">
                Built-in consent workflow with full audit logging for compliance.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Download className="h-10 w-10 text-orange-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">PDF Export</h3>
              <p className="text-sm text-gray-600">
                Generate professional one-page summaries with full audit trail.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">
                  Create a Screening
                </h3>
                <p className="text-gray-600">
                  Enter the applicant's information and property details.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Request Consent</h3>
                <p className="text-gray-600">
                  Send a consent request via email. The applicant agrees with
                  one click.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">
                  Upload or Pull Report
                </h3>
                <p className="text-gray-600">
                  Upload a PDF report or use our mock API for testing.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Review & Export</h3>
                <p className="text-gray-600">
                  See the summary with traffic-light indicators. Export as PDF
                  when ready.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>
            &copy; 2025 Landlord Background Summary. This is an MVP
            demonstration.
          </p>
          <p className="mt-2">
            This summary is informational and not legal advice. Comply with all
            fair housing laws.
          </p>
        </div>
      </footer>
    </div>
  );
}
