import type {  StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import NotesList from '../components/NotesList'

const meta = {
  title: 'Notes/NotesList',
  component: NotesList,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    notes: { control: 'object' },
    isLoading: { control: 'boolean' },
    error: { control: false },
    hasNextPage: { control: 'boolean' },
    isFetchingNextPage: { control: 'boolean' },
  },
  args: {
    onDelete: fn(),
    onEdit: fn(),
    fetchNextPage: fn(),
    isLoading: false,
    error:  null as Error | null,
    hasNextPage: false,
    isFetchingNextPage: false,
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const List: Story = {
  args: {
    notes: [
      {
        id: "1",
        authorId: "1",
        title: "Test Note Title",
        content: `This is my note body.It can be long and detailed.`,
        createdAt: new Date(),
        hidden: false,
        tags: ["study", "work"],
      },
      {
        id: "2",
        authorId: "1",
        title: "Second Note",
        content: "Another note content.",
        createdAt: new Date(),
        hidden: true,
        tags: ["personal"],
      },
    ],
  },
}

export const Empty: Story = {
  args: {
    notes: [],
  },
}

export const Loading: Story = {
  args: {
    notes: [],
    isLoading: true,
  },
}

export const ErrorState: Story = {
  args: {
    notes: [],
    isLoading: false,
    error: new Error("Failed to fetch notes"),
  },
}

export const WithLoadMore: Story = {
  args: {
    notes: [
      {
        id: "1",
        authorId: "1",
        title: "Note 1",
        content: "First page note",
        createdAt: new Date(),
        hidden: false,
        tags: ["work"],
      },
    ],
    hasNextPage: true,
    isFetchingNextPage: false,
  },
}

export const FetchingMore: Story = {
  args: {
    notes: [
      {
        id: "1",
        authorId: "1",
        title: "Note 1",
        content: "First page note",
        createdAt: new Date(),
        hidden: false,
        tags: ["work"],
      },
    ],
    hasNextPage: true,
    isFetchingNextPage: true,
  },
}