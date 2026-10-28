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
    setShowHidden }
    : Props) {

    const [search, setSearch] = useState("")
    const handleSearchChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setSearch(e.target.value)
        onFilterChange("search", (params) => {
            const value = e.target.value.trim()
            if (value) {
                params.set("title:contains", value)
            }
        })
    }


    const handleShowHiddenChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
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
    const handleShowElderNotes = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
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
        <div className="flex gap-2 items-center">
            <div className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400">
                Filters
                <input type="text" className="my-4 bg-orange-100 p-2 rounded-md" placeholder="Search" value={search} onChange={handleSearchChange} />
            </div>
            <label className="w-1xl px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400">
                <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} />
                Show hidden
            </label>

            <label className="w-1xl px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400">
                <input type="checkbox" checked={showElderNotes} onChange={handleShowElderNotes} />
                Show elder Notes
            </label>

            <div className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400">
                <p >Filter by Tags:</p>

                <div className="flex flex-wrap gap-3">
                    {availableTags.map((tag) => {
                        const isChecked = selectedTags.includes(tag)
                        return (
                            <label key={tag}>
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
                        className="w-full py-2 px-2 mt-2  text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
                        onClick={() => {
                            onTagsChange([])
                        }}
                    >
                        Clear tags
                    </button>
                )}
            </div>
        </div>
    )
}