import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import NoteFilterForm from "./NoteFilterForm"

describe("NoteFilterForm", () => {
    const mockSetFilters = vi.fn()

    beforeEach(() => {
        mockSetFilters.mockClear()
    })

    it("renders form with all controls", () => {
        const filters = new URLSearchParams()
        const availableTags = ["react", "vitest", "typescript"]

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={mockSetFilters}
                availableTags={availableTags}
            />
        )

        expect(screen.getByText("Filters")).toBeInTheDocument()
        expect(screen.getByText("Show hidden")).toBeInTheDocument()
        expect(screen.getByText("Show elder Notes")).toBeInTheDocument()
        expect(screen.getByText("Per Page:")).toBeInTheDocument()
        expect(screen.getByText("Filter by Tags:")).toBeInTheDocument()
        expect(screen.getByText("react")).toBeInTheDocument()
        expect(screen.getByText("vitest")).toBeInTheDocument()
        expect(screen.getByText("typescript")).toBeInTheDocument()
    })

    it("calls setFilters with trimmed search value", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()
        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            filters.set("search", newParams.get("search") || "")
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={[]}
            />
        )

        const searchInput = screen.getByPlaceholderText("Search")
        await user.type(searchInput, "  react  ")

        expect(filters.get("search")).toBe("react")
    })

    it("removes search param when input is cleared", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()
        filters.set("search", "react")

        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            if (newParams.get("search")) {
                filters.set("search", newParams.get("search"))
            } else {
                filters.delete("search")
            }
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={[]}
            />
        )

        const searchInput = screen.getByPlaceholderText("Search")
        await user.clear(searchInput)

        expect(filters.has("search")).toBe(false)
    })

    it("toggles show_hidden param on checkbox change", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()
        filters.set("show_hidden", "false")

        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            if (newParams.has("show_hidden")) {
                filters.set("show_hidden", newParams.get("show_hidden")!)
            } else {
                filters.delete("show_hidden")
            }
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={[]}
            />
        )

        const checkbox = screen.getByRole("checkbox", { name: /show hidden/i })
        await user.click(checkbox)

        expect(filters.has("show_hidden")).toBe(false)
    })

    it("toggles sort param on checkbox change", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()

        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            filters.set("sort", newParams.get("sort") || "-createdAt")
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={[]}
            />
        )

        const checkbox = screen.getByRole("checkbox", { name: /show elder notes/i })
        await user.click(checkbox)

        expect(filters.get("sort")).toBe("createdAt")
    })

    it("updates per_page param on select change", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()

        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            filters.set("per_page", newParams.get("per_page") || "2")
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={[]}
            />
        )

        const select = screen.getByRole("combobox")
        await user.selectOptions(select, "10")

        expect(filters.get("per_page")).toBe("10")
    })

    it("adds tag to params when checkbox is checked", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()
        const availableTags = ["react", "vitest"]

        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            if (newParams.get("tags")) {
                filters.set("tags", newParams.get("tags")!)
            } else {
                filters.delete("tags")
            }
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={availableTags}
            />
        )

        const checkbox = screen.getByRole("checkbox", { name: /react/i })
        await user.click(checkbox)

        expect(filters.get("tags")).toBe("react")
    })

    it("removes tag from params when checkbox is unchecked", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()
        filters.set("tags", "react,vitest")
        const availableTags = ["react", "vitest"]

        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            if (newParams.get("tags")) {
                filters.set("tags", newParams.get("tags")!)
            } else {
                filters.delete("tags")
            }
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={availableTags}
            />
        )

        const checkbox = screen.getByRole("checkbox", { name: /react/i })
        await user.click(checkbox)

        expect(filters.get("tags")).toBe("vitest")
    })

    it("clears all tags when clear button is clicked", async () => {
        const user = userEvent.setup()
        const filters = new URLSearchParams()
        filters.set("tags", "react,vitest")
        const availableTags = ["react", "vitest"]

        const setFilters = vi.fn((fn) => {
            const newParams = fn(new URLSearchParams(filters))
            if (newParams.get("tags")) {
                filters.set("tags", newParams.get("tags")!)
            } else {
                filters.delete("tags")
            }
        })

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={setFilters}
                availableTags={availableTags}
            />
        )

        const clearButton = screen.getByRole("button", { name: /clear tags/i })
        await user.click(clearButton)

        expect(filters.has("tags")).toBe(false)
    })

    it("does not render clear button when no tags selected", () => {
        const filters = new URLSearchParams()
        const availableTags = ["react", "vitest"]

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={mockSetFilters}
                availableTags={availableTags}
            />
        )

        expect(
            screen.queryByRole("button", { name: /clear tags/i })
        ).not.toBeInTheDocument()
    })

    it("renders empty tags section when availableTags is empty", () => {
        const filters = new URLSearchParams()

        render(
            <NoteFilterForm
                filters={filters}
                setFilters={mockSetFilters}
                availableTags={[]}
            />
        )

        expect(screen.getByText("Filter by Tags:")).toBeInTheDocument()

        const checkboxes = screen.queryAllByRole("checkbox")

        expect(checkboxes).toHaveLength(2)
        expect(checkboxes[0]).toHaveAccessibleName("Show hidden")
        expect(checkboxes[1]).toHaveAccessibleName("Show elder Notes")
    })
})