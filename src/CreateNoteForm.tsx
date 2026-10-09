import type { Note } from "./types"
import styles from "./NoteCard.module.css"
import {useForm,type SubmitHandler} from "react-hook-form"

interface Props {
  onSubmit: (note: Omit<Note, "id">) => void
  submitting?: boolean
}

type CreateNoteFormValues={
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function CreateNoteForm({
  onSubmit,
  submitting,
}: Props) {
  const {register,
      handleSubmit,
      reset,
      watch,
      formState: {errors},
    } = useForm<CreateNoteFormValues>({
      mode:"onChange",
    })

  const handleFormSubmit: SubmitHandler<CreateNoteFormValues> = (data) => {
    onSubmit({
      title: data.title.trim(),
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      tags: data.tags.split(",").map((tag) => tag.trim()).filter(tag => !!tag)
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
        
          {...register("title",{required:{
            value: true, message:"Title is required"
          },
          maxLength:{
            value: 64,
            message: "Title must be at most 64 characters"
          }})}
        />
        {errors.title && <p>{errors.title.message}</p>}
      </div>
      <div>
        <textarea
          className={styles.textarea}
          placeholder="Content"
          maxLength={500}
          {...register("content",{required:{
            value:true,
            message: "Content  is required"
          }
        })}
        />  
        <p className={styles.counter}>{content.length} / 500</p>
      </div>

      <div>
        <input
          className={styles.input}
          type="text"
          placeholder="Tags"
          {...register("tags",{
            validate: (value) => {
              const tags = value
              .split(",")
              .map((tag) => tag.trim())
              .filter((tag) => !!tag)
              return tags.length > 5 ? "You can only add up to 5 tags" : true
            }
          })}
        ></input>
        {errors.tags && <p>{errors.tags.message}</p>}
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
