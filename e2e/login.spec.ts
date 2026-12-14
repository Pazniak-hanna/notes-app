import { test, expect } from '@playwright/test';

test("existing user can login", async ({ page }) => {
    await page.goto("http://localhost:5173")
    await page.getByRole("link", { name: "Login" }).click()
    await expect(
        page.getByRole("heading", { name: "Login" })
    ).toBeVisible()
    await page.getByPlaceholder("Email").fill("admin@mail.com")

    await page.getByPlaceholder("Password").fill("admin")
    await page.getByRole("heading", { name: "Login" }).click()
    await page.getByRole("button", { name: "Login" }).click()
    await expect(
        page.getByRole("link", { name: "Notes" })
    ).toBeVisible()
    await expect(page.url()).toContain("/notes")
})