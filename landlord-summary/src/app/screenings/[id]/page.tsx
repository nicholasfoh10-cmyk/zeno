"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Upload, Download, Database, FileText } from "lucide-react"
import Link from "next/link"
import { StatusBadge } from "@/components/StatusBadge"
import { SectionCard } from "@/components/SectionCard"
import { AuditList } from "@/components/AuditList"
import { FullSummary } from "@/lib/scoring"
import { formatDistanceToNow } from "date-fns"

interface ScreeningPageProps {
  params: { id: string }
}

interface Screening {
  id: string
  applicantName: string
  applicantEmail: string
  status: string
  consentAt?: string
  reportSource?: string
  summaryJson?: FullSummary
  createdAt: string
  property?: {
    label: string
    address1: string
    city: string
    state: string
  }
  auditLogs: Array<{
    id: string
    event: string
    meta?: any
    createdAt: string
  }>
}

export default function ScreeningPage({ params }: ScreeningPageProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [screening, setScreening] = useState<Screening | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (status === "authenticated") {
      fetchScreening()
    }
  }, [status, params.id])

  const fetchScreening = async () => {
    try {
      const response = await fetch(`/api/screenings/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setScreening(data.screening)
      } else if (response.status === 404) {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Error fetching screening:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMockReport = async (mockId: string = 'sample1') => {
    setActionLoading('mock')
    try {
      const response = await fetch('/api/reports/mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screeningId: params.id,
          mockId
        })
      })

      if (response.ok) {
        await fetchScreening() // Refresh data
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error fetching mock report:', error)
      alert('An error occurred. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleExportPdf = async () => {
    setActionLoading('pdf')
    try {
      const response = await fetch(`/api/pdf/${params.id}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `screening-summary-${screening?.applicantName?.replace(/\s+/g, '-')}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        alert('Error generating PDF')
      }
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('An error occurred. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (status === "unauthenticated") {
    router.push('/dashboard')
    return null
  }

  if (!screening) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Screening Not Found</h2>
          <p className="text-gray-600 mb-4">The screening you're looking for doesn't exist or you don't have access to it.</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  const statusLabels: Record<string, string> = {
    PENDING_CONSENT: "Pending Consent",
    CONSENT_GRANTED: "Consent Granted",
    REPORT_ATTACHED: "Report Attached",
    SUMMARY_READY: "Summary Ready"
  }

  const canFetchReport = screening.status === 'CONSENT_GRANTED' || screening.status === 'REPORT_ATTACHED'
  const hasSummary = screening.summaryJson && screening.status === 'SUMMARY_READY'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{screening.applicantName}</h1>
                <p className="text-gray-600">{screening.applicantEmail}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline">
                {statusLabels[screening.status] || screening.status}
              </Badge>
              {hasSummary && (
                <StatusBadge status={screening.summaryJson!.overall} />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property & Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Screening Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Property</Label>
                    <div className="mt-1">
                      {screening.property ? (
                        <div>
                          <div className="font-medium">{screening.property.label}</div>
                          <div className="text-sm text-gray-600">
                            {screening.property.address1}<br />
                            {screening.property.city}, {screening.property.state}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">No property assigned</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Created</Label>
                    <div className="mt-1 font-medium">
                      {formatDistanceToNow(new Date(screening.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
                
                {screening.consentAt && (
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Consent Granted</Label>
                    <div className="mt-1 font-medium">
                      {formatDistanceToNow(new Date(screening.consentAt), { addSuffix: true })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            {canFetchReport && (
              <Card>
                <CardHeader>
                  <CardTitle>Get Background Report</CardTitle>
                  <CardDescription>
                    Fetch a background report to generate the screening summary
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-4">
                    <Button
                      onClick={() => handleMockReport('sample1')}
                      disabled={actionLoading !== null}
                      variant="outline"
                    >
                      {actionLoading === 'mock' ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                          Fetching...
                        </>
                      ) : (
                        <>
                          <Database className="w-4 h-4 mr-2" />
                          Pull Mock Report (Mixed)
                        </>
                      )}
                    </Button>
                    
                    <Button
                      onClick={() => handleMockReport('sample2')}
                      disabled={actionLoading !== null}
                      variant="outline"
                    >
                      <Database className="w-4 h-4 mr-2" />
                      Pull Mock Report (Clean)
                    </Button>
                    
                    <Button disabled variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload PDF (Coming Soon)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Summary Sections */}
            {hasSummary && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Background Summary</h2>
                  <Button
                    onClick={handleExportPdf}
                    disabled={actionLoading !== null}
                    variant="outline"
                  >
                    {actionLoading === 'pdf' ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Export PDF
                      </>
                    )}
                  </Button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <SectionCard
                    title="Identity Verification"
                    summary={screening.summaryJson!.sections.identity}
                  />
                  <SectionCard
                    title="Credit History"
                    summary={screening.summaryJson!.sections.credit}
                  />
                  <SectionCard
                    title="Criminal Records"
                    summary={screening.summaryJson!.sections.criminal}
                  />
                  <SectionCard
                    title="Eviction History"
                    summary={screening.summaryJson!.sections.evictions}
                  />
                </div>

                <SectionCard
                  title="Employment Verification"
                  summary={screening.summaryJson!.sections.employment}
                />

                {/* Notes */}
                {screening.summaryJson!.notes && screening.summaryJson!.notes.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Important Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {screening.summaryJson!.notes.map((note, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start">
                            <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                            {note}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {/* Pending States */}
            {screening.status === 'PENDING_CONSENT' && (
              <Card>
                <CardHeader>
                  <CardTitle>Waiting for Consent</CardTitle>
                  <CardDescription>
                    The applicant has been sent a consent request via email
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Once {screening.applicantName} provides consent, you'll be able to fetch their background report
                    and generate a summary.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <AuditList logs={screening.auditLogs} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}