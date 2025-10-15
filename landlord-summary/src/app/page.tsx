import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Shield, FileText, Clock } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Landlord Background Summary Dashboard
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Streamline your tenant screening process with clear, actionable background report summaries.
            Get the insights you need to make informed rental decisions.
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="text-lg px-8 py-3">
              Get Started
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader className="text-center">
              <Shield className="w-12 h-12 mx-auto mb-4 text-blue-600" />
              <CardTitle className="text-lg">Secure Consent</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Compliant consent process with clear terms and audit trails for every screening request.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <FileText className="w-12 h-12 mx-auto mb-4 text-green-600" />
              <CardTitle className="text-lg">Clear Summaries</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Plain-English explanations of credit, criminal, eviction, and employment data with traffic-light status indicators.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-purple-600" />
              <CardTitle className="text-lg">Quick Decisions</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Get actionable insights at a glance with our intelligent scoring system and detailed explanations.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <Clock className="w-12 h-12 mx-auto mb-4 text-orange-600" />
              <CardTitle className="text-lg">Full Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Complete activity logging for compliance and transparency throughout the screening process.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* How it Works */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Invite Tenant</h3>
              <p className="text-gray-600">Send a consent request to your prospective tenant via email.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Get Report</h3>
              <p className="text-gray-600">Upload background report or pull from our mock API for testing.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Review Summary</h3>
              <p className="text-gray-600">Get clear insights with our traffic-light system and export PDFs.</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
              <CardDescription className="text-lg">
                Sign in to create your first tenant screening in minutes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard">
                <Button size="lg" className="w-full">
                  Sign In & Start Screening
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}