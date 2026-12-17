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

    const noteTitle = `Read Test Note ${Date.now()}`

    await page.getByRole("link", { name: "+ Create Note" }).click()
    await expect(page.getByText("Create new Note")).toBeVisible()

    await page.getByPlaceholder("Title").fill( noteTitle )
    await page.getByPlaceholder("Content").fill("This is the content of the note for reading test")
    await page.getByPlaceholder("Tag name").fill("readme")

    await page.getByRole("button", { name: "Add Note" }).click()
    await expect(page.url()).toContain("/notes")

    await expect(page.getByText(noteTitle)).toBeVisible()
    await page.getByRole("heading", { name: noteTitle }).click()
    await expect(page.url()).toMatch(/\/notes\/[^/]+$/)
    await expect(
        page.getByRole("heading", { name: noteTitle })
    ).toBeVisible()

    await expect(
        page.getByText("This is the content of the note for reading test")
    ).toBeVisible()

    await expect(
        page.getByText("readme")
    ).toBeVisible()

    await expect(
        page.getByRole("link", { name: "Back to notes" })
    ).toBeVisible()

    await expect(
        page.getByRole("button", { name: "Edit" })
    ).toBeVisible()
    await expect(
        page.getByRole("button", { name: "Delete" })
    ).toBeVisible()
})