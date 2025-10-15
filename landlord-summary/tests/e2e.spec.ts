import { test, expect } from "@playwright/test";

// Basic smoke test to load landing page
// Full auth flow would require NextAuth mocks; here we just assert routes exist

test("landing page loads", async ({ page }) => {
  await page.goto("http://localhost:3000/");
  await expect(page.getByText("Landlord Background Summary")).toBeVisible();
});
