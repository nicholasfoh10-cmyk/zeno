"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"

interface User {
  id: string
  email: string
  name?: string
  createdAt: string
  _count: {
    landlords: number
  }
}

interface Screening {
  id: string
  applicantName: string
  applicantEmail: string
  status: string
  createdAt: string
  landlord: {
    user: {
      email: string
      name?: string
    }
  }
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [screenings, setScreenings] = useState<Screening[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAdminData()
  }, [])

  const fetchAdminData = async () => {
    try {
      // In a real app, these would be protected admin endpoints
      // For MVP, we'll show mock data
      setUsers([
        {
          id: '1',
          email: 'landlord@example.com',
          name: 'Test Landlord',
          createdAt: new Date().toISOString(),
          _count: { landlords: 1 }
        }
      ])
      
      setScreenings([
        {
          id: 'test-screening-pending',
          applicantName: 'John Doe',
          applicantEmail: 'john.doe@example.com',
          status: 'PENDING_CONSENT',
          createdAt: new Date().toISOString(),
          landlord: {
            user: {
              email: 'landlord@example.com',
              name: 'Test Landlord'
            }
          }
        },
        {
          id: 'test-screening-complete',
          applicantName: 'Jane Smith',
          applicantEmail: 'jane.smith@example.com',
          status: 'SUMMARY_READY',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          landlord: {
            user: {
              email: 'landlord@example.com',
              name: 'Test Landlord'
            }
          }
        }
      ])
    } catch (error) {
      console.error('Error fetching admin data:', error)
    } finally {
      setLoading(false)
    }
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
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">System overview and manual testing tools</p>
            </div>
            <Link href="/dashboard">
              <Button variant="outline">
                Back to Main App
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Test Actions</CardTitle>
            <CardDescription>
              Useful links for testing the application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/dashboard">
                <Button variant="outline" className="w-full">
                  Main Dashboard
                </Button>
              </Link>
              <Link href="/screenings/new">
                <Button variant="outline" className="w-full">
                  Create Screening
                </Button>
              </Link>
              <Link href="/api/mock-report?id=sample1" target="_blank">
                <Button variant="outline" className="w-full">
                  View Mock Report
                </Button>
              </Link>
              <Link href="/consent/test-token-123">
                <Button variant="outline" className="w-full">
                  Test Consent Page
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
            <CardDescription>
              Registered users in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p>Loading users...</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Landlord Profiles</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>{user.name || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{user._count.landlords}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Screenings Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Screenings</CardTitle>
            <CardDescription>
              All tenant screenings across the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p>Loading screenings...</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Landlord</TableHead>
                    <TableHead>Status</TableHead>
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
                        <div>
                          <div className="font-medium">{screening.landlord.user.name || 'Unnamed'}</div>
                          <div className="text-sm text-gray-600">{screening.landlord.user.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {statusLabels[screening.status] || screening.status}
                        </Badge>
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

        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
            <CardDescription>
              Current system status and configuration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Environment</h4>
                <p className="text-sm text-gray-600">Development</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Database</h4>
                <p className="text-sm text-gray-600">PostgreSQL (Local)</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Authentication</h4>
                <p className="text-sm text-gray-600">NextAuth.js (Email + Google)</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">File Storage</h4>
                <p className="text-sm text-gray-600">Local filesystem</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Scenarios */}
        <Card>
          <CardHeader>
            <CardTitle>Test Scenarios</CardTitle>
            <CardDescription>
              Common testing workflows for the MVP
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-medium">Complete Screening Flow</h4>
                <p className="text-sm text-gray-600 mt-1">
                  1. Sign in → 2. Create new screening → 3. Use consent link → 4. Pull mock report → 5. Export PDF
                </p>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <h4 className="font-medium">Mock Data Testing</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Use sample1 (mixed results) and sample2 (clean results) to test different scoring scenarios
                </p>
              </div>
              <div className="border-l-4 border-yellow-500 pl-4">
                <h4 className="font-medium">Consent Flow</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Test the tenant consent experience by using the consent links from created screenings
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}