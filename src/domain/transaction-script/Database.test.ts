import { describe, expect, it } from 'vitest'
import { Database } from './Database.ts'

describe('Database', () => {
  it('returns the same snapshot reference across calls when empty', () => {
    const database = new Database()

    expect(database.getAllItems()).toBe(database.getAllItems())
  })

  it('constructs its initial state from explicit seed items', async () => {
    const database = new Database([
      { id: 'item-1', shape: 'square', color: 'teal' },
      { id: 'item-2', shape: 'triangle', color: 'indigo' },
    ])

    expect(database.getAllItems()).toHaveLength(2)
    await expect(database.getItem('item-2')).resolves.toEqual({
      id: 'item-2',
      shape: 'triangle',
      color: 'indigo',
    })
  })

  it('invalidates its cached snapshot only after a save', async () => {
    const database = new Database()
    const emptySnapshot = database.getAllItems()

    await database.save({ id: 'item-1', shape: 'square', color: 'teal' })
    const updatedSnapshot = database.getAllItems()

    expect(updatedSnapshot).not.toBe(emptySnapshot)
    expect(database.getAllItems()).toBe(updatedSnapshot)
  })

  it('does not expose mutable internal rows', async () => {
    const seed = { id: 'item-1', shape: 'square', color: 'teal' } as const
    const database = new Database([seed])
    const firstRead = await database.getItem('item-1')
    const secondRead = await database.getItem('item-1')

    expect(firstRead).toEqual(seed)
    expect(firstRead).not.toBe(secondRead)
    expect(database.getAllItems()[0]).not.toBe(seed)
  })
})
