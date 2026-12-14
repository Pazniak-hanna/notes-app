import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import useDebounced from "./use-debounced"

describe("useDebounced", () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it("returns initial value immediately", () => {
        const { result } = renderHook(() => useDebounced("test", 500))

        expect(result.current).toBe("test")
    })

    it("updates value after delay", () => {
        const { result, rerender } = renderHook(
            ({ value, delay }) => useDebounced(value, delay),
            { initialProps: { value: "initial", delay: 500 } }
        )

        rerender({ value: "updated", delay: 500 })

        expect(result.current).toBe("initial")

        act(() => {
            vi.advanceTimersByTime(500)
        })

        expect(result.current).toBe("updated")
    })

    it("cancels previous timer on new change", () => {
        const { result, rerender } = renderHook(
            ({ value, delay }) => useDebounced(value, delay),
            { initialProps: { value: "first", delay: 500 } }
        )

        rerender({ value: "second", delay: 500 })
        rerender({ value: "third", delay: 500 })

        act(() => {
            vi.advanceTimersByTime(250)
        })

        expect(result.current).toBe("first")

        act(() => {
            vi.advanceTimersByTime(250)
        })

        expect(result.current).toBe("third")
    })
})