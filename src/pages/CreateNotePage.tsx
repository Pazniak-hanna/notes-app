import { useAuthContext } from "../hooks/useAuthContext"
import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form"
import type { Note, NoteDTO } from "../types"
import { useNavigate, useParams } from "react-router"
import { mapNoteFromDTO } from "../utils"
import { useState, useEffect } from "react"

type CreateNoteFormValues = {
    title: string
    content: string
    hidden: boolean
    tags: {
        value: string
    }[]
}

export default function CreateNotePage() {
    const { user } = useAuthContext()
    const navigate = useNavigate()

    const { id } = useParams<{ id: string }>()
    const isEditMode = Boolean(id)
    const [isLoadingNote, setIsLoadingNote] = useState(isEditMode)

    const { register,
        handleSubmit,
        reset,
        watch,
        control,
        trigger,
        formState: { errors },
    } = useForm<CreateNoteFormValues>({
        mode: "onChange",
        defaultValues: {
            title: "",
            content: "",
            hidden: false,
            tags: [{ value: "Not specified" }],
        },
    })
    const { fields: tagFields, append, remove, } = useFieldArray({
        control,
        name: "tags",
        rules: {
            validate: {
                minTags: (tags) => tags.length >= 1 || "At least one tag is required",
                maxTags: (tags) => tags.length <= 5 || "You can only add up to 5 tags",
            },
        },
    })

    useEffect(() => {
        if (isEditMode && id) {
            fetch(`http://localhost:3000/notes/${id}`)
                .then((res) => {
                    if (!res.ok) {
                        if (res.status === 404) {
                            throw new Error("NOTE_NOT_FOUND")
                        }
                        throw new Error(`Ошибка сервера: ${res.status}`)
                    }
                    return res.json()
                })
                .then((data: NoteDTO) => {
                    const note = mapNoteFromDTO(data)
                    reset({
                        title: note.title,
                        content: note.content,
                        hidden: note.hidden,
                        tags: note.tags.length > 0
                            ? note.tags.map(tag => ({ value: tag }))
                            : [{ value: "Not specified" }],
                    })
                    setIsLoadingNote(false)
                })
                .catch((err) => {
                    console.error(err)
                    navigate("/notes")
                })
        }
    }, [id, isEditMode, reset, navigate])

    const handleFormSubmit: SubmitHandler<CreateNoteFormValues> = (data) => {

        const note = {
            title: data.title.trim(),
            authorId: user!.id,
            content: data.content.trim(),
            createdAt: new Date(),
            hidden: data.hidden,
            tags: data.tags
                .map((tag) => tag.value.trim())
                .filter(Boolean)
                .filter((tag, index, arr) => arr.indexOf(tag) === index),
        } satisfies Omit<Note, "id">

        const url = isEditMode ? `http://localhost:3000/notes/${id}` : "http://localhost:3000/notes"
        const method = isEditMode ? "PUT" : "POST"

        fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(note),
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Сервер вернул ошибку ${res.status}`)
                }
                return res.json()
            })
            .then(() => {
                reset()
                navigate("/notes")
            })
            .catch((err) => {
                alert(err.message || "Что-то пошло не так")
            })
    }



    const content = watch("content") ?? ""

    if (isLoadingNote) {
        return <div className="min-h-screen flex items-center justify-center">Loading note...</div>
    }
    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <form onSubmit={handleSubmit(handleFormSubmit)} className="w-full max-w-xl space-y-8 p-10 flex flex-col items-center bg-amber-100 rounded-lg shadow-lg">
                <label className="block py-3 text-2xl font-medium text-gray-700 mb-2">
                    {isEditMode ? "Edit Note" : "Create new Note"}
                </label>
                <div className="w-full text-center">
                    <input
                        className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400"
                        type="text"
                        placeholder="Title"

                        {...register("title", {
                            required: {
                                value: true, message: "Title is required"
                            },
                            maxLength: {
                                value: 64,
                                message: "Title must be at most 64 characters"
                            }
                        })}
                    />
                    {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
                </div>
                <div className="w-full text-center">
                    <textarea
                        className="w-full  px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400 resize-none min-h-[100px] "
                        placeholder="Content"
                        maxLength={5000}
                        {...register("content", {
                            required: {
                                value: true,
                                message: "Content  is required"
                            }
                        })}
                    />
                    <p className="text-xs text-gray-500 ml-auto">{content.length} / 5000</p>
                </div>

                <div className="w-full text-center">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                    {tagFields.map((field, index) => (
                        <div key={field.id} className="flex gap-[5px] mt-2 justify-center">
                            <input type="text"
                                className="flex-1 px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400 "
                                placeholder={`Not specified`}
                                maxLength={100}
                                {...register(`tags.${index}.value`, {
                                    validate: (value) =>
                                        value.trim().length > 0
                                            ? true
                                            : `Tag ${index} cannot be empty`
                                    ,
                                })}
                            />
                            {tagFields.length > 1 && (
                                <button type="button" className="px-3 py-2 text-sm text-white bg-orange-400 hover:bg-red-600 rounded-md transition-colors" onClick={() => {
                                    remove(index)
                                    setTimeout(() => {
                                        trigger("tags")
                                    }, 0)
                                }}>
                                    Remove this tag {index + 1}
                                </button>
                            )}

                        </div>
                    ))}
                    {tagFields.length < 5 &&
                        <button type="button" className="w-full py-2  mt-2  text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors " onClick={() => append({ value: "" })}>
                            Add tag
                        </button>}

                    {errors.tags?.root?.type === "maxTags" && (
                        <p className="text-sm text-red-500">
                            {errors.tags.root.message}
                        </p>
                    )}
                    {errors.tags?.root?.type === "minTags" && (
                        <p className="text-sm text-red-500">
                            {errors.tags.root.message}
                        </p>
                    )}
                </div>

                <div className="w-full text-center">
                    <label className="text-sm text-gray-700 cursor-pointer inline-flex items-center gap-2">
                        <input
                            className="w-4 h-4 accent-orange-500"
                            type="checkbox" {...register("hidden")}
                        ></input>
                        Hidden
                    </label>
                </div>


                <button
                    className="w-full py-2.5 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors disabled:opacity-50"
                    type="submit"
                >
                    {isEditMode ? "Save Changes" : "Add Note"}
                </button>

            </form>
        </div>
    )
}
