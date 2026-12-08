import { useState } from "react"

interface Props {
    availableTags: string[],
    selectedTags: string[],
    onFilterChange: (
        filter: string,
        apply: (params: URLSearchParams) => void
    ) => void
    onTagsChange: (tags: string[]) => void
    showHidden: boolean
    setShowHidden: (value: boolean) => void
    showElderNotes: boolean
    setShowElderNotes: (value: boolean) => void
    perPage: number
    setPerPage: (value: number) => void
}

export default function NoteFilterForm({
    onFilterChange,
    selectedTags,
    availableTags,
    onTagsChange,
    showHidden,
    setShowHidden,
    showElderNotes,
    setShowElderNotes,
    perPage,  // ✅ деструктуризация
    setPerPage  // ✅ деструктуризация
}: Props) {

    const [search, setSearch] = useState("")

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.trim()
        setSearch(value)
        onFilterChange("search", (params) => {
            if (value) {
                params.set("title:contains", value)
            } else {
                params.delete("title:contains")
            }
        })
    }

    const handleShowHiddenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setShowHidden(e.target.checked)
        onFilterChange("showHidden", (params) => {
            if (!e.target.checked) {
                params.set("hidden", "false")
            } else {
                params.delete("hidden")
            }
        })
    }

    const handleTagToggle = (tag: string) => {
        const updatedTags = selectedTags.includes(tag)
            ? selectedTags.filter((t) => t !== tag)
            : [...selectedTags, tag]
        onTagsChange(updatedTags)
    }

    const handleShowElderNotesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setShowElderNotes(e.target.checked)
        onFilterChange("showElderNotes", (params) => {
            params.set("_sort", e.target.checked ? "createdAt" : "-createdAt")
        })
    }

    const handlePerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = parseInt(e.target.value)
        setPerPage(value)
        onFilterChange("perPage", (params) => {
            params.set("_per_page", value.toString())
        })
    }

    return (
        <div className="flex flex-wrap gap-2 items-center">
            <div className="w-full md:w-auto px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md transition-colors duration-300">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Filters</span>
                <input
                    type="text"
                    className="my-2 w-full bg-orange-100 dark:bg-gray-800 text-gray-900 dark:text-white p-2 rounded-md focus:outline-none focus:border-orange-400 transition-colors"
                    placeholder="Search"
                    value={search}
                    onChange={handleSearchChange}
                />
            </div>

            <label className="px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md flex items-center gap-2 cursor-pointer transition-colors duration-300">
                <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} className="w-4 h-4 accent-orange-500" />
                <span className="text-gray-700 dark:text-gray-200 text-sm">Show hidden</span>
            </label>
            <label className="px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md flex items-center gap-2 cursor-pointer transition-colors duration-300">
                <input
                    type="checkbox"
                    checked={showElderNotes}
                    onChange={handleShowElderNotesChange}
                    className="w-4 h-4 accent-orange-500"
                />
                <span className="text-gray-700 dark:text-gray-200 text-sm">Show elder Notes</span>
            </label>

            <label className="px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md flex items-center gap-2">
                Per Page:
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

            <div className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-md transition-colors duration-300">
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
                        className="w-full py-2 px-2 mt-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
                        onClick={() => onTagsChange([])}
                    >
                        Clear tags
                    </button>
                )}
            </div>
        </div>
    )
}