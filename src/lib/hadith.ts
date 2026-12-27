import type { Lang } from '@/store/settings'

type Text = { text: string; grade: string; ref: string; explanation: string }
export type Hadith = Text & { id: string; ar: string; lang: Lang }

const cache = new Map<string, Promise<unknown>>()

function load<T>(path: string): Promise<T> {
  let p = cache.get(path)
  if (!p) {
    p = fetch(`/data/hadith/${path}.json`).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`)
      return r.json()
    })
    p.catch(() => cache.delete(path))
    cache.set(path, p)
  }
  return p as Promise<T>
}

/** Хадисы одного раздела. Если нет перевода на выбранный язык, берём другой и помечаем это полем lang. */
async function loadCategory(category: string, lang: Lang): Promise<Hadith[]> {
  const [ar, own] = await Promise.all([
    load<{ id: string; text: string }[]>(`ar/${category}`),
    load<Record<string, Text>>(`${lang}/${category}`),
  ])
  // Таджикский есть у каждого хадиса (по нему и составлен список), поэтому он запасной.
  const spare = ar.every((h) => own[h.id]) ? own : await load<Record<string, Text>>(`tg/${category}`)
  return ar.map((h) => ({ ...(own[h.id] ?? spare[h.id]), id: h.id, ar: h.text, lang: own[h.id] ? lang : 'tg' }))
}

/** Несколько разделов сразу. Один хадис бывает в нескольких разделах, повторы убираем. */
export async function loadHadith(categories: string[], lang: Lang): Promise<Hadith[]> {
  const lists = await Promise.all(categories.map((c) => loadCategory(c, lang)))
  return [...new Map(lists.flat().map((h) => [h.id, h])).values()]
}
