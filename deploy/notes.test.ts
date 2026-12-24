import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addNote } from './notes.ts'

test('メモを追加すると、次の id が付く', () => {
  const notes = addNote([{ id: 1, title: '牛乳を買う' }], 'パンを買う')
  assert.deepEqual(notes.at(-1), { id: 2, title: 'パンを買う' })
})

test('前後の空白は取り除く', () => {
  const notes = addNote([], '  掃除する  ')
  assert.equal(notes[0]?.title, '掃除する')
})

test('空のタイトルは断る', () => {
  assert.throws(() => addNote([], '   '), /title is required/)
})
