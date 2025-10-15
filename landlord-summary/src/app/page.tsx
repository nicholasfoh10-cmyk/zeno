import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Landlord Background
            <span className="text-blue-600"> Summary Dashboard</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Streamline tenant screening with AI-powered background report analysis. 
            Get clear, actionable insights in plain English with comprehensive audit trails.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8 py-6">
              <Link href="/api/auth/signin">
                Get Started
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
              <Link href="#features">
                Learn More
              </Link>
            </Button>
          </div>
        </div>

        <div id="features" className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
                Smart Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Automatically extract key signals from background reports and present them in clear, 
                traffic-light status indicators with plain-English explanations.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">📄</span>
                </div>
                PDF Export
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Generate professional one-page PDF summaries with status overviews, 
                detailed explanations, and compliance disclaimers.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-bold">🔒</span>
                </div>
                Audit Trail
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Complete consent logging and audit trails for compliance. 
                Track every action from consent request to PDF export.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to streamline your tenant screening?
          </h2>
          <p className="text-gray-600 mb-8">
            Join landlords who trust our platform for fast, accurate, and compliant background checks.
          </p>
          <Button asChild size="lg" className="text-lg px-8 py-6">
            <Link href="/api/auth/signin">
              Start Screening Today
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
