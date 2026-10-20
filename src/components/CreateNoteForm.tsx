import { useAuthContext } from "../hooks/useAuthContext"
import type { Note } from "../types"
import styles from "./NoteCard.module.css"
import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form"

interface Props {
  onSubmit: (note: Omit<Note, "id">) => void
  submitting?: boolean
}

type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: {
    value: string
  }[]
}

export default function CreateNoteForm({
  onSubmit,
  submitting,
}: Props) {
  const { user } = useAuthContext()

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
    onSubmit({
      title: data.title.trim(),
      authorId: user!.id,
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      tags: data.tags
        .map((tag) => tag.value.trim())
        .filter(Boolean)
        .filter((tag, index, arr) => arr.indexOf(tag) === index),
    })
    reset()
  }
  const content = watch("content") ?? ""

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className={styles.form}>
      <div>
        <input
          className={styles.input}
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
        {errors.title && <p>{errors.title.message}</p>}
      </div>
      <div>
        <textarea
          className={styles.textarea}
          placeholder="Content"
          maxLength={500}
          {...register("content", {
            required: {
              value: true,
              message: "Content  is required"
            }
          })}
        />
        <p className={styles.counter}>{content.length} / 500</p>
      </div>

      <div>
        <label>Tags</label>
        {tagFields.map((field, index) => (
          <div key={field.id} style={{ display: "flex", marginTop: "8px" }}>
            <input type="text" className={styles.input} placeholder={`Not specified`} maxLength={100}
              {...register(`tags.${index}.value`, {
                validate: (value) =>
                  value.trim().length > 0
                    ? true
                    : `Tag ${index} cannot be empty`
                ,
              })}
            />
            {tagFields.length > 1 && (
              <button type="button" className={styles.button} onClick={() => {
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
          <button type="button" className={styles.button} onClick={() => append({ value: "" })}>
            Add tag
          </button>}

        {errors.tags?.root?.type === "maxTags" && (
          <p style={{ color: "red", fontSize: "12px" }}>
            {errors.tags.root.message}
          </p>
        )}
        {errors.tags?.root?.type === "minTags" && (
          <p style={{ color: "red", fontSize: "12px" }}>
            {errors.tags.root.message}
          </p>
        )}
      </div>

      <div>
        <label>
          <input
            className={styles.input}
            type="checkbox" {...register("hidden")}
          ></input>
          Hidden
        </label>
      </div>


      <button
        className={styles.button}
        type="submit"
        disabled={submitting}
      >
        Add Note
      </button>
      {submitting && <p>Adding...</p>}
    </form>
  )
}
