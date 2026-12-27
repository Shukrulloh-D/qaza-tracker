import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type AyahRef = { s: number; a: number }

type ReaderState = {
  /** Где остановились в чтении. */
  last: AyahRef | null
  bookmarks: AyahRef[]
  setLast: (ref: AyahRef) => void
  toggleBookmark: (ref: AyahRef) => void
}

const same = (x: AyahRef, y: AyahRef) => x.s === y.s && x.a === y.a

export const useReader = create<ReaderState>()(
  persist(
    (set) => ({
      last: null,
      bookmarks: [],
      setLast: (last) => set({ last }),
      toggleBookmark: (ref) =>
        set((s) => ({
          bookmarks: s.bookmarks.some((b) => same(b, ref))
            ? s.bookmarks.filter((b) => !same(b, ref))
            : [ref, ...s.bookmarks],
        })),
    }),
    { name: 'qaza-reader', version: 1 },
  ),
)
