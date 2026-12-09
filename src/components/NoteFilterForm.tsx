import Search from "./filters/search"

interface Props {
    filters: URLSearchParams
    setFilters: (fn: (prev: URLSearchParams) => URLSearchParams) => void
    availableTags: string[]
}

export default function NoteFilterForm({
    filters,
    setFilters,
    availableTags,
}: Props) {

    const sortAsc = filters.get("sort") === "createdAt"
    const perPage = filters.get("per_page") || "2"
    const selectedTags = filters.get("tags")
        ? filters.get("tags")!.split(",").map(t => t.trim()).filter(Boolean)
        : []

    const handleSearchChange = (value: string) => {
        setFilters((prev) => {
            if (value.trim() === "") {
                prev.delete("search")
            } else {
                prev.set("search", value.trim())
            }
            return prev
        })
    }

    const handleShowHiddenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters((prev) => {
            if (e.target.checked) {
                prev.delete("show_hidden")
            } else {
                prev.set("show_hidden", "false")
            }
            return prev
        })
    }

    const handleSortChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters((prev) => {
            prev.set("sort", e.target.checked ? "createdAt" : "-createdAt")
            return prev
        })
    }

    const handlePerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters((prev) => {
            prev.set("per_page", e.target.value)
            return prev
        })
    }

    const handleTagToggle = (tag: string) => {
        setFilters((prev) => {
            const current = prev.get("tags")
            const currentTags = current
                ? current.split(",").map(t => t.trim()).filter(Boolean)
                : []

            const updated = currentTags.includes(tag)
                ? currentTags.filter(t => t !== tag)
                : [...currentTags, tag]

            if (updated.length === 0) {
                prev.delete("tags")
            } else {
                prev.set("tags", updated.join(","))
            }
            return prev
        })
    }

    const handleClearTags = () => {
        setFilters((prev) => {
            prev.delete("tags")
            return prev
        })
    }

    return (
        <div className="flex flex-wrap gap-2 items-center">
            <div className="w-full md:w-auto px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Filters</span>
                <Search
                    placeholder="Search"
                    value={filters.get("search") || ""}
                    onChange={handleSearchChange}
                />
            </div>

            <label className="px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md flex items-center gap-2 cursor-pointer">
                <input
                    type="checkbox"
                    defaultChecked={filters.get("show_hidden") !== "false"}
                    onChange={handleShowHiddenChange}
                    className="w-4 h-4 accent-orange-500"
                />
                <span className="text-gray-700 dark:text-gray-200 text-sm">Show hidden</span>
            </label>

            <label className="px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md flex items-center gap-2 cursor-pointer">
                <input
                    type="checkbox"
                    checked={sortAsc}
                    onChange={handleSortChange}
                    className="w-4 h-4 accent-orange-500"
                />
                <span className="text-gray-700 dark:text-gray-200 text-sm">Show elder Notes</span>
            </label>

            <label className="px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md flex items-center gap-2">
                <span className="text-gray-700 dark:text-gray-200 text-sm">Per Page:</span>
                <select
                    className="bg-gray-100 dark:bg-gray-800 p-2 rounded-md"
                    value={perPage}
                    onChange={handlePerPageChange}
                >
                    <option value="2">2</option>
                    <option value="10">10</option>
                    <option value="50">50</option>
                </select>
            </label>

            <div className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Filter by Tags:</p>
                <div className="flex flex-wrap gap-3">
                    {availableTags.map((tag) => {
                        const isChecked = selectedTags.includes(tag)
                        return (
                            <label key={tag} className="flex items-center gap-1 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isChecked}
                                    className="w-4 h-4 accent-orange-500"
                                    onChange={() => handleTagToggle(tag)}
                                />
                                <span className="text-gray-700 dark:text-gray-300 text-sm">{tag}</span>
                            </label>
                        )
                    })}
                </div>
                {selectedTags.length > 0 && (
                    <button
                        type="button"
                        className="w-full py-2 px-2 mt-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md"
                        onClick={handleClearTags}
                    >
                        Clear tags
                    </button>
                )}
            </div>
        </div>
    )
}