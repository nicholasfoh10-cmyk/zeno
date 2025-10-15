'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { SectionCard } from '@/components/SectionCard'
import { AuditList } from '@/components/AuditList'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Screening {
  id: string
  applicantName: string
  applicantEmail: string
  status: string
  rentAmount?: number
  createdAt: string
  property?: {
    label: string
    address1: string
    city: string
    state: string
    zip: string
  }
  summaryJson?: {
    overall: string
    sections: {
      identity: { status: string; explanation: string }
      credit: { status: string; explanation: string }
      criminal: { status: string; explanation: string }
      evictions: { status: string; explanation: string }
      employment: { status: string; explanation: string }
    }
    notes: string[]
  }
  auditLogs: Array<{
    id: string
    event: string
    meta?: any
    createdAt: string
  }>
}

export default function ScreeningPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const [screening, setScreening] = useState<Screening | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin')
      return
    }

    if (status === 'authenticated' && params.id) {
      fetchScreening()
    }
  }, [status, params.id, router])

  const fetchScreening = async () => {
    try {
      const response = await fetch(`/api/screenings/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setScreening(data)
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Error fetching screening:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleMockReport = async (mockId: string) => {
    setActionLoading(true)
    try {
      const response = await fetch('/api/reports/mock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          screeningId: params.id,
          mockId
        }),
      })

      if (response.ok) {
        const updatedScreening = await response.json()
        setScreening(updatedScreening)
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error fetching mock report:', error)
      alert('An error occurred while fetching the mock report')
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING_CONSENT':
        return 'bg-yellow-100 text-yellow-800'
      case 'CONSENT_GRANTED':
        return 'bg-blue-100 text-blue-800'
      case 'REPORT_ATTACHED':
        return 'bg-purple-100 text-purple-800'
      case 'SUMMARY_READY':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING_CONSENT':
        return 'Pending Consent'
      case 'CONSENT_GRANTED':
        return 'Consent Granted'
      case 'REPORT_ATTACHED':
        return 'Report Attached'
      case 'SUMMARY_READY':
        return 'Summary Ready'
      default:
        return status
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading screening...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated' || !screening) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button asChild variant="outline">
              <Link href="/dashboard">
                ← Back to Dashboard
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{screening.applicantName}</h1>
              <p className="text-gray-600">{screening.applicantEmail}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge className={getStatusColor(screening.status)}>
              {getStatusText(screening.status)}
            </Badge>
            {screening.summaryJson && (
              <StatusBadge status={screening.summaryJson.overall as any} />
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Property Information */}
            {screening.property && (
              <Card>
                <CardHeader>
                  <CardTitle>Property Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-medium">{screening.property.label}</p>
                    <p className="text-gray-600">
                      {screening.property.address1}, {screening.property.city}, {screening.property.state} {screening.property.zip}
                    </p>
                    {screening.rentAmount && (
                      <p className="text-lg font-semibold text-green-600">
                        ${screening.rentAmount.toLocaleString()}/month
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>
                  Manage this screening
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {screening.status === 'CONSENT_GRANTED' && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Fetch mock background report:</p>
                    <div className="flex gap-2">
                      <Select onValueChange={handleMockReport} disabled={actionLoading}>
                        <SelectTrigger className="w-48">
                          <SelectValue placeholder="Select mock report" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sample1">Sample 1 (Mixed Results)</SelectItem>
                          <SelectItem value="sample2">Sample 2 (All Green)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {screening.status === 'SUMMARY_READY' && (
                  <div className="flex gap-2">
                    <Button asChild>
                      <Link href={`/api/pdf/${screening.id}`} target="_blank">
                        Export PDF Summary
                      </Link>
                    </Button>
                  </div>
                )}

                {screening.status === 'PENDING_CONSENT' && (
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      Waiting for applicant consent. An email has been sent to {screening.applicantEmail}.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Summary Sections */}
            {screening.summaryJson && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900">Background Summary</h2>
                <div className="grid gap-4">
                  <SectionCard
                    title="Identity"
                    status={screening.summaryJson.sections.identity}
                  />
                  <SectionCard
                    title="Credit"
                    status={screening.summaryJson.sections.credit}
                  />
                  <SectionCard
                    title="Criminal"
                    status={screening.summaryJson.sections.criminal}
                  />
                  <SectionCard
                    title="Evictions"
                    status={screening.summaryJson.sections.evictions}
                  />
                  <SectionCard
                    title="Employment"
                    status={screening.summaryJson.sections.employment}
                  />
                </div>

                {screening.summaryJson.notes && screening.summaryJson.notes.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Important Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {screening.summaryJson.notes.map((note, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start">
                            <span className="text-gray-400 mr-2">•</span>
                            {note}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <AuditList auditLogs={screening.auditLogs} />
          </div>
        </div>
      </div>
    </div>
  )
}
