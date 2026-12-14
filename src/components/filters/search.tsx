import { useEffect, useState } from "react"

interface Props {
    placeholder: string
    value: string
    onChange: (value: string) => void
}

export default function Search({
    placeholder,
    value,
    onChange,
}: Props) {
    const [search, setSearch] = useState(value)

    const handleSearchChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setSearch(e.target.value)
        if (e.target.value.trim() !== value.trim()) {
            onChange(e.target.value.trim())
        }
    }

    useEffect(() => {
        if (search.trim() !== value.trim()) {
            setSearch(value)
        }
    }, [value])

    return (
        <input
            className="bg-gray-100 p-2 rounded-md"
            type="text"
            placeholder={placeholder}
            value={search}
            onChange={handleSearchChange}
        />
    )
}