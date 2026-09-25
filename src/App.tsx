import { useState,useEffect } from "react"
import type {Note, NoteDTO} from "./types"
import NoteCard from "./NoteCard"
import CreateNoteForm from "./CreateNoteForm"
import { mapNoteFromDTO } from "./utils"

function App(){
  const [notes,setNotes] = useState<Note[]>([])

  useEffect(()=>{
    fetch('http://localhost:5173/notes')
      .then((res) => res.json())
      .then((data: NoteDTO[]) => 
        setNotes(
          data.map((note)=>(mapNoteFromDTO(note))),
    ),
  )
  },[])
 
const handleSubmit = (note: Note) => {
    fetch('http://localhost:5173/notes',{
      method:'Post',
      headers:{
        'Content-Type':'application/json'
      },
      body: JSON.stringify(note),
    })
    .then((res) => res.json())
    .then((note: NoteDTO)=>
    setNotes([...notes,mapNoteFromDTO(note),
    ]),
  )
}
  return (
    <div>
      
      <h1>Hello word</h1>
      <CreateNoteForm onSubmit={handleSubmit}/>
      {notes.map((note) => (
        <NoteCard key = {note.id} note={note}/>
      ))}
    </div>
  )
}
export default App

