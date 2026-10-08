import {useState} from "react"

interface Props{
    onFilterChange:(
        filter: string,
        apply: (params: URLSearchParams) => void
    ) => void
}

export default function NoteFilterForm({onFilterChange}: Props){

    const [search,setSearch] = useState("")
    const handleSearchChange = (
        e: React.ChangeEvent<HTMLInputElement>
    )=>{
        setSearch(e.target.value)
        onFilterChange("search", (params) => {
            const value = e.target.value.trim()
        if (value){
            params.set("title:contains",value)
        }
    })
    }

    const [showHidden,setShowHidden] = useState(true)
    const handleShowHiddenChange = (
        e: React.ChangeEvent<HTMLInputElement>
    )=>{
        setShowHidden(e.target.checked)
    
        onFilterChange("showHidden", (params) => {
            if (!e.target.checked){
                params.set("hidden","false")
            }
        })
    }


    return (<div>Filters
        <input type="text" placeholder="Search" value={search} onChange={handleSearchChange}/>
        <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange}/>
        Show hidden

    </div>)
}