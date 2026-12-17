import { test, expect } from "@playwright/test"

test("user can create and delete a note", async ({ page }) => {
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

    await page.getByPlaceholder("Title").fill("Note to Delete")
    await page.getByPlaceholder("Content").fill("This note will be deleted")
    await page.getByPlaceholder("Tag name").fill("test")

    await page.getByRole("button", { name: "Add Note" }).click()

    await expect(page.getByRole("heading", { name: "Note to Delete" })).toBeVisible({ timeout: 5000 })

    page.on("dialog", (dialog) => dialog.accept())

    const deleteResponsePromise = page.waitForResponse(
        (response) =>
            response.url().includes("/notes/") &&
            response.request().method() === "DELETE"
    )

    await page.getByRole("button", { name: "Delete" }).first().click()

    await deleteResponsePromise

    await page.waitForTimeout(500)

    await expect(
        page.getByRole("heading", { name: "Note to Delete" })
    ).not.toBeVisible({ timeout: 5000 })
})