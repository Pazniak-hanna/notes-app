import { useState } from "react"
import styles from "./NoteCard.module.css"

interface Props {
    availableTags: string[],
    onFilterChange: (
        filter: string,
        apply: (params: URLSearchParams) => void
    ) => void
    onTagsChange: (tags: string[]) => void
}

export default function NoteFilterForm({ onFilterChange, availableTags, onTagsChange }: Props) {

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

    const [showHidden, setShowHidden] = useState(true)
    const handleShowHiddenChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setShowHidden(e.target.checked)

        onFilterChange("showHidden", (params) => {
            if (!e.target.checked) {
                params.set("hidden", "false")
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

    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const handleTagToggle = (tag: string) => {
        const updatedTags = selectedTags.includes(tag)
            ? selectedTags.filter((t) => t !== tag)
            : [...selectedTags, tag]

        setSelectedTags(updatedTags)
        onTagsChange(updatedTags)
    }


    return (<div>Filters
        <input type="text" className={styles.input} placeholder="Search" value={search} onChange={handleSearchChange} />
        <label>
            <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} />
            Show hidden
        </label>

        <label>
            <input type="checkbox" checked={showElderNotes} onChange={handleShowElderNotes} />
            Show elder Notes
        </label>

        <div className={styles.container}>
            <p className={styles.noMargin}>Filter by Tags:</p>

            <div className={styles.row}>
                {availableTags.map((tag) => {
                    const isChecked = selectedTags.includes(tag)
                    return (
                        <label key={tag}>
                            <input
                                type="checkbox"
                                checked={isChecked}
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
                    className={styles.button}
                    onClick={() => {
                        setSelectedTags([])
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