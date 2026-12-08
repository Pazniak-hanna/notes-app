import type { Note, NoteDTO, NoteFilters, User } from "./types"
import { mapNoteFromDTO, mapNoteToDTO } from "./utils"

const API_URL=import.meta.env.VITE_API_URL
console.log(API_URL)

interface NotesResponsePaginated{
    data:NoteDTO[]
    first:number
    last:number
    next:number | null
    prev:null | null
    items:number
    pages:number
}

export const fetchAllNotes = async ({ 
    signal,
    filters 
}: {
    signal: AbortSignal
    filters?: NoteFilters
}): Promise<Note[]> => {
    const params = new URLSearchParams()
    
    if (filters) {
        Object.values(filters).forEach((fn) => fn(params))
    }
    
    const query = params.toString() ? `?${params.toString()}` : ""
    const data = await get<NoteDTO[]>(`/notes${query}`, { signal })
    return data.map(mapNoteFromDTO)
}

export const fetchNote = async ({
    signal,
    id,
}: {
    id: string
    signal: AbortSignal
}) => {
    const data = await get<NoteDTO>(`/notes/${id}`, { signal })
    return mapNoteFromDTO(data)
}

export const fetchNotes = async ({
    signal,
    filters,
    page = 1,
}: {
    signal: AbortSignal
    filters: NoteFilters
    page?: number
}) => {
    const params = new URLSearchParams()

    params.set("_page", page.toString())
    params.set("_per_page", "5")
    
    Object.values(filters).forEach((fn) => fn(params))
    
    const query = params.toString() ? `?${params.toString()}` : ""
    const fullUrl = `/notes${query}`
    const body = await get<NotesResponsePaginated>(fullUrl, { signal })

    return {
        ...body,
        data: body.data.map(mapNoteFromDTO),
    }
}

export const createNote = async (note: Omit<Note, "id">): Promise<Note> => {
    const dto = mapNoteToDTO(note) as NoteDTO
    const data = await post<NoteDTO>("/notes", dto)
    return mapNoteFromDTO(data)
}


export const deleteNote = async (id: string): Promise<void> => {
    const response = await fetch(`${API_URL}/notes/${id}`, {
        method: "DELETE",
    })
    
    if (response.status === 404) {
        return 
    }

    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status}`)
    }
}


export const updateNote = async (id: string, data: Partial<Note>): Promise<Note> => {
    const dto = mapNoteToDTO(data) as Partial<NoteDTO>
    const response = await fetch(`${API_URL}/notes/${id}`, {
        method: "PATCH",
        headers: { 
            "Content-Type": "application/json" 
        },
        body: JSON.stringify(dto),
    })

    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status} при обновлении заметки`)
    }

    const updatedDTO = await response.json() as NoteDTO
    return mapNoteFromDTO(updatedDTO)
}

export const loginUser = async (email: string, password: string): Promise<User> => {
   const response = await fetch(`${API_URL}/users?email=${encodeURIComponent(email)}`)
    
    if (!response.ok) {
        throw new Error("Failed to connect to the server.")
    }
    
    const users = await response.json() as User[]
    const user = users[0]

    if (!user || String(user.password) !== String(password).trim()) {
        throw new Error("Неверный email или пароль!")
    }
    
    return user
}


async function get<T>(url: string,{signal}:{signal: AbortSignal}){
    const response = await fetch(API_URL+ url,{signal})

    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status}`)
    }

    return response.json() as Promise<T>
}

async function post<T>(url: string, body: unknown): Promise<T> {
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