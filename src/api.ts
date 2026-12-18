import type { Note, NoteDTO, User } from "./types"
import { mapNoteFromDTO, mapNoteToDTO } from "./utils"



const API_URL=import.meta.env.VITE_API_URL  || 'http://localhost:5000'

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
    filters,
    userId,
}: {
    signal: AbortSignal
    filters: URLSearchParams
    userId: string
}): Promise<Note[]> => {
    const params = new URLSearchParams()
    params.set("authorId", userId)

    filters.forEach((value, key) => {
        if (key !== "authorId") {
            params.set(key, value)
        }
    })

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
    page,
    user,
}: {
    filters: URLSearchParams
    signal: AbortSignal
    user: User 
    page: number
}) => {
    const params = buildFetchNotesParams(filters, page, user)

    const query = params.toString() ? `?${params.toString()}` : ""
    const body = await get<NotesResponsePaginated>(`/notes${query}`, { signal })
    return {
        ...body,
        data: body.data.map(mapNoteFromDTO),
    }
}

export function buildFetchNotesParams(
    filters: URLSearchParams,
    page: number,
    user: User
): URLSearchParams {
    const params = new URLSearchParams()

    params.set("_page", page.toString())
    params.set("_per_page", filters.get("per_page") || "2")
    params.set("authorId", user.id) 
    params.set("_sort", filters.get("sort") || "-createdAt")

    if (filters.get("show_hidden") === "false") {
        params.set("hidden", "false")
    }

    const conditions: object[] = []

    const search = filters.get("search")
    if (search) {
        conditions.push({
            or: [
                { title: { contains: search } },
                { content: { contains: search } },
            ],
        })
    }

    const tags = filters.get("tags")
    if (tags) {
        const tagList = tags.split(",").map(t => t.trim()).filter(Boolean)
        if (tagList.length > 0) {
            conditions.push({
                or: tagList.map(tag => ({ tags: { contains: tag } })),
            })
        }
    }

    if (conditions.length === 1) {
        params.set("_where", JSON.stringify(conditions[0]))
    } else if (conditions.length > 1) {
        params.set("_where", JSON.stringify({ and: conditions }))
    }

    return params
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