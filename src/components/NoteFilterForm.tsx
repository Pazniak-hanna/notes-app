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
}

export default function NoteFilterForm({
    onFilterChange,
    selectedTags,
    availableTags,
    onTagsChange,
    showHidden,
    setShowHidden
}: Props) {

    const [search, setSearch] = useState("")

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.trim()
        setSearch(value)
        onFilterChange("search", (params) => {
            const value = e.target.value.trim()
            if (value) {
                params.set("title:contains", value)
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

    const [showElderNotes, setShowElderNotes] = useState(false)
    const handleShowElderNotes = (e: React.ChangeEvent<HTMLInputElement>) => {
        setShowElderNotes(e.target.checked)
        onFilterChange("sort", (params) => {
            params.set("_sort", e.target.checked ? "createdAt" : "-createdAt")
        })
    }

    const handleTagToggle = (tag: string) => {
        const updatedTags = selectedTags.includes(tag)
            ? selectedTags.filter((t) => t !== tag)
            : [...selectedTags, tag]
        onTagsChange(updatedTags)
    }

    return (
        <div className="flex flex-wrap gap-2 items-center">
            <div className="w-full md:w-auto px-3 py-2 bg-white border border-orange-200 rounded-md">
                <span className="text-sm font-medium text-gray-700">Filters</span>
                <input
                    type="text"
                    className="my-2 w-full bg-orange-100 p-2 rounded-md focus:outline-none focus:border-orange-400"
                    placeholder="Search"
                    value={search}
                    onChange={handleSearchChange}
                />
            </div>

            <label className="px-3 py-2 bg-white border border-orange-200 rounded-md flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} className="w-4 h-4 accent-orange-500" />
                Show hidden
            </label>

            <label className="px-3 py-2 bg-white border border-orange-200 rounded-md flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={showElderNotes} onChange={handleShowElderNotes} className="w-4 h-4 accent-orange-500" />
                Show elder Notes
            </label>

            <div className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md">
                <p className="text-sm font-medium text-gray-700 mb-2">Filter by Tags:</p>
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
                                {tag}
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