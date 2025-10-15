'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { formatDistanceToNow } from 'date-fns'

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
  }
  summaryJson?: {
    overall: string
  }
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [screenings, setScreenings] = useState<Screening[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin')
      return
    }

    if (status === 'authenticated') {
      fetchScreenings()
    }
  }, [status, router])

  const fetchScreenings = async () => {
    try {
      const response = await fetch('/api/screenings')
      if (response.ok) {
        const data = await response.json()
        setScreenings(data)
      }
    } catch (error) {
      console.error('Error fetching screenings:', error)
    } finally {
      setLoading(false)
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
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Manage your tenant screenings</p>
          </div>
          <Button asChild>
            <Link href="/screenings/new">
              New Screening
            </Link>
          </Button>
        </div>

        {screenings.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📋</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No screenings yet</h3>
              <p className="text-gray-600 mb-6">Start by inviting a tenant for background screening.</p>
              <Button asChild>
                <Link href="/screenings/new">
                  Create First Screening
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {screenings.map((screening) => (
              <Card key={screening.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{screening.applicantName}</CardTitle>
                      <CardDescription className="text-base">
                        {screening.applicantEmail}
                      </CardDescription>
                      {screening.property && (
                        <p className="text-sm text-gray-600 mt-1">
                          {screening.property.label} - {screening.property.address1}, {screening.property.city}, {screening.property.state}
                        </p>
                      )}
                      {screening.rentAmount && (
                        <p className="text-sm text-gray-600">
                          Rent: ${screening.rentAmount.toLocaleString()}/month
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(screening.status)}>
                        {getStatusText(screening.status)}
                      </Badge>
                      {screening.summaryJson && (
                        <div className="mt-2">
                          <StatusBadge status={screening.summaryJson.overall as any} />
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-500">
                      Created {formatDistanceToNow(new Date(screening.createdAt), { addSuffix: true })}
                    </p>
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/screenings/${screening.id}`}>
                          View Details
                        </Link>
                      </Button>
                      {screening.status === 'SUMMARY_READY' && (
                        <Button asChild size="sm">
                          <Link href={`/api/pdf/${screening.id}`} target="_blank">
                            Export PDF
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
