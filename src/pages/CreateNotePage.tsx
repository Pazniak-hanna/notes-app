import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form"
import type { Note } from "../types"
import { useNavigate } from "react-router"
import { useCreateNote } from "../hooks/useNoteMutations"
import { useAuthStore } from "../stores/auth.state"

type CreateNoteFormValues = {
    title: string
    content: string
    hidden: boolean
    tags: {
        value: string
    }[]
}

export default function CreateNotePage() {
    const user = useAuthStore((s) => s.user)
    const navigate = useNavigate()

    const createMutation = useCreateNote()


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



    const handleFormSubmit: SubmitHandler<CreateNoteFormValues> = (data) => {


        const note = {
            title: data.title.trim(),
            authorId: user!.id,
            content: data.content.trim(),
            createdAt: new Date(),
            hidden: data.hidden,
            tags: [...new Set(
                data.tags
                    .map((tag) => tag.value.trim())
                    .filter(Boolean)
            )],
        } satisfies Omit<Note, "id">

        createMutation.mutate(note, {
            onSuccess: () => {
                console.log("🚀 ВЫЗЫВАЮ НАВИГАЦИЮ К /notes")
                //addToast(`Заметка "${note.title}" создана`, "success")
                reset()
                navigate("/notes", { replace: true })
            },
            onError: (err) => {
                console.error("ошибка мутации", err)
                //addToast("Не удалось создать заметку. Попробуйте снова.", "error")
            }
        })
    }



    const content = watch("content") ?? ""


    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <form onSubmit={handleSubmit(handleFormSubmit)} className="w-full max-w-xl space-y-8 p-10 flex flex-col items-center bg-amber-100 rounded-lg shadow-lg">
                <label className="block py-3 text-2xl font-medium text-gray-700 mb-2">
                    Create new Note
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
                        className="w-full  px-3 py-2 bg-white border border-orange-200 rounded-md focus:outline-none focus:border-orange-400 resize-none min-height: 100px "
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
                        <div key={field.id} className="flex gap: 5px mt-2 justify-center">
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
                        <button type="button" className="w-full py-2  mt-2  text-sm text-white bg-orange-400 hover:bg-orange-600 rounded-md transition-colors "
                            onClick={() => append({ value: "" })}>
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
                {createMutation.isError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm flex justify-between items-center">
                        <span>
                            <span className="font-medium">Ошибка создания заметки.</span>
                            <span className="ml-1">
                                {createMutation.error instanceof Error
                                    ? createMutation.error.message
                                    : "Попробуйте снова"}
                            </span>
                        </span>
                        <button
                            type="button"
                            onClick={() => createMutation.reset()}
                            className="ml-2 hover:text-red-900"
                        >
                            Закрыть
                        </button>
                    </div>
                )}
                <button
                    className="w-full py-2.5 bg-orange-400 hover:bg-orange-500 text-white font-medium rounded-md transition-colors disabled:opacity-50"
                    type="submit"
                    disabled={createMutation.isPending}
                >
                    {createMutation.isPending ? "Saving..." : "Add Note"}
                </button>

            </form>
        </div>
    )
}
