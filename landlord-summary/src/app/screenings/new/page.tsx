"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Send } from "lucide-react"
import Link from "next/link"

export default function NewScreening() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    applicantName: "",
    applicantEmail: "",
    propertyLabel: "",
    propertyAddress1: "",
    propertyCity: "",
    propertyState: "",
    propertyZip: "",
    rentAmount: ""
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Create property first if provided
      let propertyId = undefined
      if (formData.propertyLabel && formData.propertyAddress1) {
        const propertyResponse = await fetch('/api/properties', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            label: formData.propertyLabel,
            address1: formData.propertyAddress1,
            city: formData.propertyCity,
            state: formData.propertyState,
            zip: formData.propertyZip
          })
        })
        
        if (propertyResponse.ok) {
          const propertyData = await propertyResponse.json()
          propertyId = propertyData.property.id
        }
      }

      // Create screening
      const response = await fetch('/api/screenings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantName: formData.applicantName,
          applicantEmail: formData.applicantEmail,
          propertyId,
          rentAmount: formData.rentAmount ? parseFloat(formData.rentAmount) : undefined
        })
      })

      if (response.ok) {
        const data = await response.json()
        router.push(`/screenings/${data.screening.id}`)
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error creating screening:', error)
      alert('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">New Screening</h1>
              <p className="text-gray-600">Invite a tenant for background screening</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Tenant Information</CardTitle>
            <CardDescription>
              Enter the applicant's details to send a consent request
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Applicant Details */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="applicantName">Applicant Name *</Label>
                  <Input
                    id="applicantName"
                    value={formData.applicantName}
                    onChange={(e) => setFormData(prev => ({ ...prev, applicantName: e.target.value }))}
                    placeholder="John Doe"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="applicantEmail">Applicant Email *</Label>
                  <Input
                    id="applicantEmail"
                    type="email"
                    value={formData.applicantEmail}
                    onChange={(e) => setFormData(prev => ({ ...prev, applicantEmail: e.target.value }))}
                    placeholder="john@example.com"
                    required
                  />
                </div>
              </div>

              {/* Property Details (Optional) */}
              <div className="space-y-4 pt-6 border-t">
                <div>
                  <h3 className="text-lg font-medium mb-2">Property Details (Optional)</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Add property information to help organize your screenings
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="propertyLabel">Property Label</Label>
                  <Input
                    id="propertyLabel"
                    value={formData.propertyLabel}
                    onChange={(e) => setFormData(prev => ({ ...prev, propertyLabel: e.target.value }))}
                    placeholder="Main Street Apartment"
                  />
                </div>
                
                <div>
                  <Label htmlFor="propertyAddress1">Address</Label>
                  <Input
                    id="propertyAddress1"
                    value={formData.propertyAddress1}
                    onChange={(e) => setFormData(prev => ({ ...prev, propertyAddress1: e.target.value }))}
                    placeholder="123 Main Street"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="propertyCity">City</Label>
                    <Input
                      id="propertyCity"
                      value={formData.propertyCity}
                      onChange={(e) => setFormData(prev => ({ ...prev, propertyCity: e.target.value }))}
                      placeholder="New York"
                    />
                  </div>
                  <div>
                    <Label htmlFor="propertyState">State</Label>
                    <Input
                      id="propertyState"
                      value={formData.propertyState}
                      onChange={(e) => setFormData(prev => ({ ...prev, propertyState: e.target.value }))}
                      placeholder="NY"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="propertyZip">ZIP Code</Label>
                    <Input
                      id="propertyZip"
                      value={formData.propertyZip}
                      onChange={(e) => setFormData(prev => ({ ...prev, propertyZip: e.target.value }))}
                      placeholder="10001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="rentAmount">Monthly Rent ($)</Label>
                    <Input
                      id="rentAmount"
                      type="number"
                      value={formData.rentAmount}
                      onChange={(e) => setFormData(prev => ({ ...prev, rentAmount: e.target.value }))}
                      placeholder="2500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <Link href="/dashboard">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Consent Request
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}