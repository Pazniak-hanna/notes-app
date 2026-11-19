import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form"
import { useNavigate, useParams } from "react-router"
import { useEffect, useRef } from "react"
import { useUpdateNote } from "../hooks/useNoteMutations"
import { useQuery } from "@tanstack/react-query"
import { fetchNote } from "../api"
import { useAuthStore } from "../stores/auth.state"

type EditNoteFormValues = {
    title: string
    content: string
    hidden: boolean
    tags: {
        value: string
    }[]
}

export default function EditNotePage() {
    const user = useAuthStore((s) => s.user)
    const navigate = useNavigate()
    const { id } = useParams<{ id: string }>()

    const updateMutation = useUpdateNote()

    const {
        data: note,
        isLoading,
        error: queryError
    } = useQuery({
        queryKey: ["note", id],
        queryFn: ({ signal }) => fetchNote({ signal, id: id! }),
        enabled: !!id,
        retry: 1,
    })

    const {
        register,
        handleSubmit,
        reset,
        watch,
        control,
        trigger,
        formState: { errors },
    } = useForm<EditNoteFormValues>({
        mode: "onChange",
        defaultValues: {
            title: "",
            content: "",
            hidden: false,
            tags: [{ value: "" }],
        },
    })

    const { fields: tagFields, append, remove } = useFieldArray({
        control,
        name: "tags",
        rules: {
            validate: {
                minTags: (tags) => tags.length >= 1 || "At least one tag is required",
                maxTags: (tags) => tags.length <= 5 || "You can only add up to 5 tags",
            },
        },
    })

    const hasInitializedForm = useRef(false)
    useEffect(() => {
        if (note && !hasInitializedForm.current) {
            reset({
                title: note.title,
                content: note.content,
                hidden: note.hidden,
                tags: note.tags && note.tags.length > 0
                    ? note.tags.map((tag: string) => ({ value: tag }))
                    : [{ value: "" }],
            })
            hasInitializedForm.current = true
        }
    }, [note, reset])


    const handleFormSubmit: SubmitHandler<EditNoteFormValues> = (data) => {
        if (!user || !id) {
            navigate("/error", { state: { errorMessage: "You must be logged in to edit a note." } })
            return
        }

        const updatedData = {
            title: data.title.trim(),
            content: data.content.trim(),
            hidden: data.hidden,
            tags: data.tags
                .map((tag) => tag.value.trim())
                .filter(Boolean)
                .filter((tag, index, arr) => arr.indexOf(tag) === index),
        }

        updateMutation.mutate(
            { id, data: updatedData },
            {
                onSuccess: () => {
                    navigate(`/notes/${id}`)
                },
                onError: (err) => {
                    console.error("Failed to update note:", err)

                }
            }
        )
    }

    const content = watch("content") ?? ""

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white p-4">
                <p className="text-gray-500 text-xl">Loading note...</p>
            </div>
        )
    }
    if (queryError && !note) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white p-4 flex-col gap-4">
                <p className="text-red-500 text-xl">Error loading note.</p>
                <button onClick={() => navigate("/notes")} className="py-2 px-4 bg-orange-400 text-white rounded-md">
                    Back to notes
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <form onSubmit={handleSubmit(handleFormSubmit)} className="w-full max-w-xl space-y-8 p-10 flex flex-col items-center bg-amber-100 rounded-lg shadow-lg">
                <label className="block py-3 text-2xl font-medium text-gray-700 mb-2">
                    Edit Note
                </label>

                <div className="w-full text-center">
                    <input
                        className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400"
                        type="text"
                        placeholder="Title"
                        {...register("title", {
                            required: { value: true, message: "Title is required" },
                            maxLength: { value: 64, message: "Title must be at most 64 characters" }
                        })}
                    />
                    {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>}
                </div>

                <div className="w-full text-center">
                    <textarea
                        className="w-full px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400 resize-none  min-height: 100px"
                        placeholder="Content"
                        maxLength={5000}
                        {...register("content", {
                            required: { value: true, message: "Content is required" }
                        })}
                    />
                    <p className="text-xs text-gray-500 text-right mt-1">{content.length} / 5000</p>
                </div>

                <div className="w-full text-center">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                    {tagFields.map((field, index) => (
                        <div key={field.id} className="flex gap: 5px mt-2 justify-center">
                            <input
                                type="text"
                                className="flex-1 px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400"
                                placeholder="Tag name"
                                maxLength={100}
                                {...register(`tags.${index}.value`, {
                                    validate: (value) =>
                                        value.trim().length > 0 ? true : `Tag ${index + 1} cannot be empty`
                                })}
                            />
                            {tagFields.length > 1 && (
                                <button
                                    type="button"
                                    className="px-3 py-2 text-sm text-white bg-orange-400 hover:bg-red-600 rounded-md transition-colors"
                                    onClick={() => {
                                        remove(index)
                                        setTimeout(() => trigger("tags"), 0)
                                    }}
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    ))}

                    {tagFields.length < 5 && (
                        <button
                            type="button"
                            className="w-full py-2 mt-2 text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors"
                            onClick={() => append({ value: "" })}
                        >
                            + Add tag
                        </button>
                    )}

                    {errors.tags?.root?.type === "maxTags" && (
                        <p className="text-sm text-red-500 mt-1">{errors.tags.root.message}</p>
                    )}
                    {errors.tags?.root?.type === "minTags" && (
                        <p className="text-sm text-red-500 mt-1">{errors.tags.root.message}</p>
                    )}
                </div>

                <div className="w-full text-center">
                    <label className="text-sm text-gray-700 cursor-pointer inline-flex items-center gap-2">
                        <input
                            className="w-4 h-4 accent-orange-500"
                            type="checkbox"
                            {...register("hidden")}
                        />
                        Hidden
                    </label>
                </div>
                {updateMutation.isError && (
                    <div className="w-full p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm flex justify-between items-center">
                        <span>
                            <span className="font-medium">Ошибка сохранения.</span>
                            <span className="ml-1">
                                {updateMutation.error instanceof Error
                                    ? updateMutation.error.message
                                    : "Попробуйте снова"}
                            </span>
                        </span>
                        <button
                            type="button"
                            onClick={() => updateMutation.reset()}
                            className="ml-2 hover:text-red-900"
                        >
                            Закрыть
                        </button>
                    </div>
                )}
                <button
                    className="w-full py-2.5 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors disabled:opacity-50"
                    type="submit"
                    disabled={updateMutation.isPending}
                >
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </div>
    )
}