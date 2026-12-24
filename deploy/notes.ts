export type Note = { id: number; title: string }

export function addNote(notes: Note[], title: string): Note[] {
  const trimmed = title.trim()
  if (trimmed === '') {
    throw new Error('title is required')
  }
  const id = Math.max(0, ...notes.map((note) => note.id)) + 1
  return [...notes, { id, title: trimmed }]
}
