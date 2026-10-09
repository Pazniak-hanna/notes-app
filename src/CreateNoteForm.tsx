import type { Note } from "./types"
import styles from "./NoteCard.module.css"
import {useForm,type SubmitHandler,useFieldArray} from "react-hook-form"

interface Props {
  onSubmit: (note: Omit<Note, "id">) => void
  submitting?: boolean
}

type CreateNoteFormValues={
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
  const {register,
      handleSubmit,
      reset,
      watch,
      control,
      formState: {errors},
    } = useForm<CreateNoteFormValues>({
      mode:"onChange",
      defaultValues: {
      title: "",
      content: "",
      hidden: false,
      tags: [{ value: "" }],
    },
    })
    const {fields: tagFields,  append,  remove,} = useFieldArray({control,  name: "tags",})


  const handleFormSubmit: SubmitHandler<CreateNoteFormValues> = (data) => {
    onSubmit({
      title: data.title.trim(),
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      tags: data.tags
        .map((tag) => tag.value.trim())
        .filter(Boolean),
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
        <label>Tags</label>
        {tagFields.map((field, index) => (
        <div key={field.id}>
          <input type="text" placeholder={`Tag ${index + 1}`}
            {...register(`tags.${index}.value`, {
            validate: (value) =>
              value.trim().length > 0
                ? true
                : `Tag ${index} cannot be empty`,
          })}
          />
          <button type="button" onClick={() => remove(index)}>
                Remove this tag {index +1}
          </button>
          {errors.tags?.[index]?.value?.message}
        </div>
      ))}
      <button type="button" onClick={() => append({ value: "" })}>
        Add tag
      </button>
        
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
