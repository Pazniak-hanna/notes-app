import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import NoteCard from "./NoteCard"
import { useFavoriteStore } from "../stores/favorites.state"
import { useToasterStore } from "../stores/toasterStore"
import type { Note } from "../types"

const baseNote: Note = {
    id: "note-1",
    authorId: "1",
    title: "План лекции",
    content: "Unit, Integration, E2E",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    hidden: false,
    tags: ["react", "vitest"],
}

function renderNoteCard(
    note: Note = baseNote,
    overrides: { onDelete?: (id: string) => void; onEdit?: (id: string) => void } = {}
) {
    const onDelete = overrides.onDelete ?? vi.fn()
    const onEdit = overrides.onEdit ?? vi.fn()

    render(
        <MemoryRouter>
            <NoteCard note={note} onDelete={onDelete} onEdit={onEdit} />
        </MemoryRouter>
    )

    return { onDelete, onEdit }
}

describe("NoteCard", () => {
    beforeEach(() => {
        useFavoriteStore.setState({ noteIds: [] })
        useToasterStore.setState({ toasts: [] })
    })

    it("renders title inside h2 heading", () => {
        renderNoteCard()

        expect(
            screen.getByRole("heading", {
                level: 2,
                name: "План лекции",
            })
        ).toBeInTheDocument()
    })

    it("calls onDelete with note id when delete button is clicked", async () => {
        const user = userEvent.setup()
        const { onDelete } = renderNoteCard()

        await user.click(screen.getByRole("button", { name: "Delete" }))

        expect(onDelete).toHaveBeenCalledTimes(1)
        expect(onDelete).toHaveBeenCalledWith("note-1")
    })

    it("does not render tags when tags array is empty", () => {
        const emptyTagsNote: Note = { ...baseNote, tags: [] }

        renderNoteCard(emptyTagsNote)

        expect(screen.queryByText("react")).not.toBeInTheDocument()
        expect(screen.queryByText("vitest")).not.toBeInTheDocument()
    })

    it("renders all tags", () => {
        renderNoteCard()

        expect(screen.getByText("react")).toBeInTheDocument()
        expect(screen.getByText("vitest")).toBeInTheDocument()
    })

    it("applies opacity class when note is hidden", () => {
        const hiddenNote: Note = { ...baseNote, hidden: true }
        renderNoteCard(hiddenNote)

        const card = screen.getByTestId("note-card")
        expect(card.className).toContain("opacity-50")
    })

    it("shows empty star when note is not favorite", () => {
        renderNoteCard()

        const favBtn = screen.getByTestId("favorite-btn-note-1")
        expect(favBtn).toHaveTextContent("☆")
    })

    it("shows filled star when note is favorite", () => {
        useFavoriteStore.setState({ noteIds: ["note-1"] })

        renderNoteCard()

        const favBtn = screen.getByTestId("favorite-btn-note-1")
        expect(favBtn).toHaveTextContent("★")
    })

    it("toggles favorite and shows toast on click", async () => {
        const user = userEvent.setup()
        const addToast = vi.fn()
        useToasterStore.setState({ toasts: [], addToast })

        renderNoteCard()

        const favBtn = screen.getByTestId("favorite-btn-note-1")

        await user.click(favBtn)

        expect(useFavoriteStore.getState().noteIds).toContain("note-1")
        expect(addToast).toHaveBeenCalledWith(
            expect.stringContaining("отмечена как избранная"),
            "info"
        )
    })

    it("calls onEdit with note id when edit button is clicked", async () => {
        const user = userEvent.setup()
        const { onEdit } = renderNoteCard()

        await user.click(screen.getByRole("button", { name: "Edit" }))

        expect(onEdit).toHaveBeenCalledTimes(1)
        expect(onEdit).toHaveBeenCalledWith("note-1")
    })

    it("renders 'Open note' button", () => {
        renderNoteCard()

        expect(
            screen.getByRole("button", { name: "Open note" })
        ).toBeInTheDocument()
    })
})