import { test, expect } from "@playwright/test"

test("user can create a note", async ({ page }) => {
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

       await page.getByRole("link", { name: "+ Create Note" }).click()

    await expect(page.getByText("Create new Note")).toBeVisible()

    const noteTitle = `Create Test Note ${Date.now()}`

    await page.getByPlaceholder("Title").fill(noteTitle)
    await page.getByPlaceholder("Content").fill("This is a test note created by Playwright")

    await page.getByPlaceholder("Tag name").fill("e2e")

    await page.getByRole("button", { name: "Add Note" }).click()
    await expect(page.url()).toContain("/notes")

    await expect(
        page.getByRole("heading", { name: noteTitle })
    ).toBeVisible()
})