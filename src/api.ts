import type { Note, NoteDTO, NoteFilters } from "./types"
import { mapNoteFromDTO } from "./utils"

const API_URL=import.meta.env.VITE_API_URL
console.log(API_URL)

export const fetchNotes= async({ signal ,filters
}:{
    signal: AbortSignal,
    filters: NoteFilters
}) => {
        const params = new URLSearchParams()
        Object.values(filters).forEach((fn) => fn(params))
        const query = params.toString()
            ? `?${params.toString()}` :""
        
        const data=await get < NoteDTO[]>(`/notes${query}`,{signal})
        return data.map(mapNoteFromDTO)
}

export const fetchAllNotes = async ({ signal }: {
    signal: AbortSignal
}): Promise<Note[]> => {
    const data = await get<NoteDTO[]>("/notes", { signal })
    return data.map(mapNoteFromDTO)
}

export const fetchNote=async ({
    signal,
    id,
}:{
    id:string
    signal:AbortSignal
})=>{
    const data = await get<NoteDTO>(`/notes/${id}` ,
        {signal}
    )
    return mapNoteFromDTO(data)

}

export const createNote = async (note: Omit<Note, "id">): Promise<Note> => {
    const data = await post<NoteDTO>("/notes", note)
    return mapNoteFromDTO(data)
}

export const deleteNote = async (id: string): Promise<void> => {
    await del(`/notes/${id}`)
}


async function get<T>(url: string,{signal}:{signal: AbortSignal}){
    const response = await fetch(API_URL+ url,{signal})

    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status}`)
    }

    return response.json() as Promise<T>
}

async function post<T>(url: string, body: any): Promise<T> {
    const response = await fetch(`${API_URL}${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    })
    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status}`)
    }
    return response.json() as Promise<T>
}

// 3. Новая простая функция для DELETE запросов (удаление)
async function del(url: string): Promise<void> {
    const response = await fetch(`${API_URL}${url}`, {
        method: "DELETE",
    })
    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status}`)
    }
}