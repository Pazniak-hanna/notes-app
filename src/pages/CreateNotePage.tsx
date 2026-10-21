import { useAuthContext } from "../hooks/useAuthContext"
import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form"
import type { Note } from "../types"
import { useNavigate } from "react-router"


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
            tags: data.tags
                .map((tag) => tag.value.trim())
                .filter(Boolean)
                .filter((tag, index, arr) => arr.indexOf(tag) === index),
        } satisfies Omit<Note, "id">

        fetch("http://localhost:3000/notes", {
            method: "POST",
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
    }



    const content = watch("content") ?? ""

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4 items-center">
            <div>
                <input
                    className="bg-orange-100 p-2 rounded-md"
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
                {errors.title && <p className="text-red-500">{errors.title.message}</p>}
            </div>
            <div>
                <textarea
                    className="bg-orange-100 p-2 rounded-md"
                    placeholder="Content"
                    maxLength={500}
                    {...register("content", {
                        required: {
                            value: true,
                            message: "Content  is required"
                        }
                    })}
                />
                <p className="">{content.length} / 500</p>
            </div>

            <div>
                <label>Tags</label>
                {tagFields.map((field, index) => (
                    <div key={field.id} style={{ display: "flex", marginTop: "8px" }}>
                        <input type="text"
                            className="bg-orange-100 p-2 rounded-md"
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
                            <button type="button" className="" onClick={() => {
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
                    <button type="button" className="" onClick={() => append({ value: "" })}>
                        Add tag
                    </button>}

                {errors.tags?.root?.type === "maxTags" && (
                    <p className="text-red-500">
                        {errors.tags.root.message}
                    </p>
                )}
                {errors.tags?.root?.type === "minTags" && (
                    <p className="text-red-500">
                        {errors.tags.root.message}
                    </p>
                )}
            </div>

            <div>
                <label>
                    <input
                        className="flex items-center gap-2"
                        type="checkbox" {...register("hidden")}
                    ></input>
                    Hidden
                </label>
            </div>


            <button
                className="bg-orange-100 p-2 rounded-md hover:bg-orange-200 disabled:opacity-20"
                type="submit"
            >
                Add Note
            </button>

        </form>
    )
}
