"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, LogOut, User, FileText } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { StatusBadge } from "@/components/StatusBadge"
import { formatDistanceToNow } from "date-fns"

interface Screening {
  id: string
  applicantName: string
  applicantEmail: string
  status: string
  createdAt: string
  summaryJson?: {
    overall: 'GREEN' | 'YELLOW' | 'RED'
  }
  property?: {
    label: string
    address1: string
    city: string
    state: string
  }
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const [screenings, setScreenings] = useState<Screening[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "authenticated") {
      fetchScreenings()
    }
  }, [status])

  const fetchScreenings = async () => {
    try {
      const response = await fetch('/api/screenings')
      if (response.ok) {
        const data = await response.json()
        setScreenings(data.screenings)
      }
    } catch (error) {
      console.error('Error fetching screenings:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Sign in to access your tenant screening dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={() => signIn()} className="w-full">
              <User className="w-4 h-4 mr-2" />
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const statusLabels: Record<string, string> = {
    PENDING_CONSENT: "Pending Consent",
    CONSENT_GRANTED: "Consent Granted",
    REPORT_ATTACHED: "Report Attached",
    SUMMARY_READY: "Summary Ready"
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Welcome back, {session?.user?.name || session?.user?.email}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/screenings/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Screening
                </Button>
              </Link>
              <Button variant="ghost" onClick={() => signOut()}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Screenings</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{screenings.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Consent</CardTitle>
              <Badge variant="secondary">{screenings.filter(s => s.status === 'PENDING_CONSENT').length}</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Awaiting tenant response</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ready for Review</CardTitle>
              <Badge variant="default">{screenings.filter(s => s.status === 'SUMMARY_READY').length}</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">Summaries available</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <Badge variant="outline">
                {screenings.filter(s => {
                  const created = new Date(s.createdAt)
                  const now = new Date()
                  return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()
                }).length}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">New screenings</div>
            </CardContent>
          </Card>
        </div>

        {/* Screenings Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Screenings</CardTitle>
            <CardDescription>
              Manage your tenant background screenings
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p>Loading screenings...</p>
              </div>
            ) : screenings.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No screenings yet</h3>
                <p className="text-gray-600 mb-6">Start by inviting a tenant for background screening.</p>
                <Link href="/screenings/new">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Screening
                  </Button>
                </Link>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Overall</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {screenings.map((screening) => (
                    <TableRow key={screening.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{screening.applicantName}</div>
                          <div className="text-sm text-gray-600">{screening.applicantEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {screening.property ? (
                          <div>
                            <div className="font-medium">{screening.property.label}</div>
                            <div className="text-sm text-gray-600">
                              {screening.property.city}, {screening.property.state}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400">No property</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {statusLabels[screening.status] || screening.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {screening.summaryJson?.overall ? (
                          <StatusBadge status={screening.summaryJson.overall} />
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatDistanceToNow(new Date(screening.createdAt), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <Link href={`/screenings/${screening.id}`}>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}