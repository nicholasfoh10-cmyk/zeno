import { test, expect } from "@playwright/test";

test.describe("Landlord Summary MVP Smoke Tests", () => {
  test("should load the landing page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Tenant Screening");
  });

  test("should navigate to sign in page", async ({ page }) => {
    await page.goto("/");
    await page.click('text="Sign In"');
    await expect(page).toHaveURL(/\/auth\/signin/);
    await expect(page.locator("h1")).toContainText("Sign In");
  });

  // Note: Full E2E tests would require authentication setup
  // This is a basic smoke test to verify pages are accessible
  test("should show 404 for non-existent routes", async ({ page }) => {
    const response = await page.goto("/non-existent-route");
    expect(response?.status()).toBe(404);
  });
});

// More comprehensive E2E tests would include:
// - Full auth flow
// - Creating a screening
// - Consent flow
// - Uploading/fetching mock reports
// - PDF export
// These require database setup and authentication mocking
