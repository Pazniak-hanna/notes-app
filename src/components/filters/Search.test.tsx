import { it, describe, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import Search from "./search"
import "@testing-library/jest-dom/vitest"

describe("Search", () => {

    it("renders correct placeholder", async () => {
        render(
            <Search
                placeholder="Search"
                value=""
                onChange={() => { }}
            />
        )

        expect(screen.getByRole("textbox")).toHaveAttribute(
            "placeholder",
            "Search"
        )
    })

    it("shows prop value by default", async () => {
        render(
            <Search
                placeholder="Search"
                value="test"
                onChange={() => { }}
            />
        )

        expect(screen.getByRole("textbox")).toHaveValue("test")
    })

    it("updates prop value on input change", async () => {
        const onChange = vi.fn()
        render(
            <Search
                placeholder="Search"
                value="test"
                onChange={onChange}
            />
        )

        const input = screen.getByRole("textbox")

        fireEvent.change(input, {
            target: { value: "test 2  " },
        })

        expect(input).toHaveValue("test 2  ")
        expect(onChange).toHaveBeenCalledWith("test 2")
    })

    it("updates input value on prop value change", async () => {
        const { rerender } = render(
            <Search
                placeholder="Search"
                value="test"
                onChange={() => { }}
            />
        )

        const input = screen.getByRole("textbox")

        await userEvent.type(input, " xxx")

        expect(input).toHaveValue("test xxx")

        rerender(
            <Search
                placeholder="Search"
                value="new value"
                onChange={() => { }}
            />
        )

        expect(input).toHaveValue("new value")
    })

    it("calls onChange with empty string when cleared", async () => {
        const onChange = vi.fn()
        render(
            <Search
                placeholder="Search"
                value="test"
                onChange={onChange}
            />
        )

        const input = screen.getByRole("textbox")
        await userEvent.clear(input)

        expect(onChange).toHaveBeenCalledWith("")
    })

    it("does not call onChange when only spaces typed", async () => {
        const onChange = vi.fn()
        render(
            <Search
                placeholder="Search"
                value=""
                onChange={onChange}
            />
        )

        const input = screen.getByRole("textbox")
        await userEvent.type(input, "   ")

        expect(onChange).not.toHaveBeenCalled()
    })
})