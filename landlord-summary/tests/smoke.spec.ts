import { test, expect } from '@playwright/test'

test.describe('Landlord Summary Dashboard - Smoke Tests', () => {
  test('landing page loads and has correct content', async ({ page }) => {
    await page.goto('/')
    
    // Check title
    await expect(page).toHaveTitle(/Landlord Background Summary Dashboard/)
    
    // Check main heading
    await expect(page.locator('h1')).toContainText('Landlord Background Summary Dashboard')
    
    // Check CTA button
    await expect(page.locator('text=Get Started')).toBeVisible()
    
    // Check feature cards
    await expect(page.locator('text=Secure Consent')).toBeVisible()
    await expect(page.locator('text=Clear Summaries')).toBeVisible()
    await expect(page.locator('text=Quick Decisions')).toBeVisible()
    await expect(page.locator('text=Full Audit Trail')).toBeVisible()
  })

  test('dashboard redirects to auth when not signed in', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Should show sign in form
    await expect(page.locator('text=Welcome Back')).toBeVisible()
    await expect(page.locator('text=Sign In')).toBeVisible()
  })

  test('mock API endpoint returns sample data', async ({ page }) => {
    const response = await page.request.get('/api/mock-report?id=sample1')
    expect(response.ok()).toBeTruthy()
    
    const data = await response.json()
    expect(data).toHaveProperty('identity')
    expect(data).toHaveProperty('credit')
    expect(data).toHaveProperty('criminal')
    expect(data).toHaveProperty('evictions')
    expect(data).toHaveProperty('employment')
    expect(data).toHaveProperty('meta')
    
    // Check specific values from sample1
    expect(data.identity.verified).toBe(true)
    expect(data.credit.score).toBe(640)
    expect(data.criminal.recordsFound).toBe(0)
    expect(data.evictions.recordsFound).toBe(1)
    expect(data.employment.verified).toBe(true)
  })

  test('mock API returns different data for different IDs', async ({ page }) => {
    const response1 = await page.request.get('/api/mock-report?id=sample1')
    const response2 = await page.request.get('/api/mock-report?id=sample2')
    
    expect(response1.ok()).toBeTruthy()
    expect(response2.ok()).toBeTruthy()
    
    const data1 = await response1.json()
    const data2 = await response2.json()
    
    // sample2 should have better credit score
    expect(data2.credit.score).toBeGreaterThan(data1.credit.score)
    expect(data2.evictions.recordsFound).toBe(0) // sample2 has no evictions
  })

  test('consent page loads with valid token structure', async ({ page }) => {
    // Test with a fake token - should show the consent form even if token is invalid
    await page.goto('/consent/fake-token-for-testing')
    
    // Should show consent form elements
    await expect(page.locator('text=Background Screening Consent')).toBeVisible()
    await expect(page.locator('text=Consent Agreement')).toBeVisible()
    await expect(page.locator('input[type="text"]')).toBeVisible() // Name field
    await expect(page.locator('input[type="date"]')).toBeVisible() // DOB field
    await expect(page.locator('text=I Agree & Consent')).toBeVisible()
  })

  test('new screening page requires authentication', async ({ page }) => {
    await page.goto('/screenings/new')
    
    // Should redirect to dashboard which shows auth
    await expect(page.locator('text=Welcome Back')).toBeVisible()
  })

  // Note: Full end-to-end test with authentication would require setting up test auth
  // For MVP, these smoke tests verify the basic structure and API endpoints work
})