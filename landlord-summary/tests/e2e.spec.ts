import { test, expect } from "@playwright/test";

test("landing to dashboard smoke", async ({ page }) => {
  await page.goto("http://localhost:3000/");
  await expect(page.getByRole("heading", { name: /Landlord Background/i })).toBeVisible();
});
