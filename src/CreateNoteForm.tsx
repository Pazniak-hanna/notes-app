import  type {Note} from './types'
import {useState} from 'react'

interface Props{
    onSubmit:(note: Note)=> void
}

export default function CreateNoteForm({onSubmit}:Props){
    const [title, setTitle] = useState('') 
    const [titleError,setTitleError] = useState('')

    const [content,setContent]=useState('')
    const [hidden,setHidden]= useState(false)
    const [tags, setTags] = useState<string>('')
    const [tagsError,setTagsError] = useState('')



    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
          e.preventDefault()

        const currentTitle=title.trim()
        if (currentTitle.length === 0){
            setTitleError('Title is required')
            return
        }
        const currentTags=tags
            .split(',')
            .map((tag)=>tag.trim())
            .filter((tag) => !!tag)
        if (currentTags.length>5){
            setTagsError('You can only add pu to 5 tags')
            return
        }
  
    const note: Note ={
      id: Date.now().toString(),
      title,
      content: '',
      createdAt: new Date(),
      hidden:false,
      tags:currentTags
    }

    onSubmit(note)
    setTitle('')
    setContent('')
    setHidden(false)
    setTitleError('')
    setTags('')
    setTagsError('')

    }

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        {titleError && <p>{titleError}</p>}
            </div>
        <div>
            <textarea placeholder="Content" value={content} onChange={(e) => setContent(e.target.value)}> </textarea>
        </div>

        <div>
            <input type="text" placeholder='Content' value= {tags} onChange={(e) => setTags(e.target.value)}></input>
            {tagsError && <p>{tagsError}</p>}
        </div>

        <div>
            <label>
            <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)}></input>
            Hidden
        </label>
        </div>
       
        <button type="submit">Add Note</button>
      </form>
    )
}