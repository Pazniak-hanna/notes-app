import type { StoryObj } from '@storybook/react-vite'
import NoteCard from '../components/NoteCard'
import { fn ,expect} from 'storybook/test'
import { useFavoriteStore } from '../stores/favorites.state'

const meta = {
  title: 'Note/NoteCard',
  component: NoteCard,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    note: { control: 'object' },
    onDelete: { action: 'deleted' },
    onEdit: { action: 'edited' },
  },
  args: {
    onDelete: fn(),
    onEdit: fn(),
    note: {
      id: "1",
      authorId: "1",
      title: "Test Title",
      content: "Test Content",
      createdAt: new Date(),
      hidden: false,
      tags: ["1", "2"],
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Card: Story = {}

export const Hidden: Story = {
  args: {
    note: {
      id: "2",
      authorId: "1",
      title: "Hidden Note",
      content: "This note is hidden",
      createdAt: new Date(),
      hidden: true,
      tags: ["study", "work"],
    },
  },
}

useFavoriteStore.setState({ noteIds: [] })

export const Favorite: Story = {
  play: async ({canvas,userEvent})=>{
    useFavoriteStore.setState((state) => ({
      noteIds:state.noteIds.filter(
        (id) => id!== "favorite"
      ),
    }))
      const favoriteBtn=canvas.getByTestId("favorite-btn-favorite")
      await userEvent.click(favoriteBtn)
      await expect(favoriteBtn).toHaveTextContent("★")
  },
  args: {
    note: {
      id: "favorite",
      authorId: "1",
      title: "Favorite Note",
      content: "This is my note body. It can be long and detailed.",
      createdAt: new Date(),
      hidden: false,
      tags: ["favorite", "important"],
    },
  },
}