import { useEffect, useRef, useState } from 'react'
import { BookmarkIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, CopyIcon, PlayIcon, SquareIcon } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'

import { PageHeader } from '@/components/PageHeader'
import { Status } from '@/components/Status'
import { TranslationPicker } from '@/components/TranslationPicker'
import { Button } from '@/components/ui/button'
import { EDITIONS } from '@/data/translations'
import { LANG_NAMES, useT } from '@/i18n'
import { arabicDigits, audioUrl, forFont, SURAHS, surahName, useSurah } from '@/lib/quran'
import { cn } from '@/lib/utils'
import { useReader } from '@/store/reader'
import { useSettings, useTranslations } from '@/store/settings'

export default function SurahPage() {
  const n = Number(useParams().surah)
  const t = useT()
  if (!SURAHS[n - 1]) return <PageHeader title={t.nothing} back="/quran" />
  // key: при переходе к другой суре состояние (аудио, прокрутка) начинается заново.
  return <Reader key={n} n={n} />
}

function Reader({ n }: { n: number }) {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const size = useSettings((s) => s.arabicSize)
  const translations = useTranslations()
  const set = useSettings((s) => s.set)
  const bookmarks = useReader((s) => s.bookmarks)
  const toggleBookmark = useReader((s) => s.toggleBookmark)
  const [params] = useSearchParams()
  const target = Number(params.get('a')) || 1

  const surah = SURAHS[n - 1]
  const { data, langs, error, retry } = useSurah(n, ['ar', ...translations])
  // Басмала — отдельный аят только в аль-Фатихе; в суре 9 её нет вовсе.
  const { data: fatiha } = useSurah(1, ['ar'])
  const audio = useAudio(n, surah.ayahs)
  const [copied, setCopied] = useState(0)
  const ready = data !== null
  // Языки загруженного текста: после нажатия кнопки новый перевод появляется, когда скачается.
  const shown = langs.filter((l) => l !== 'ar')

  useScrollTo(ready, target)
  useRememberPlace(ready, n)

  const copy = async (a: number) => {
    if (!data) return
    try {
      await navigator.clipboard.writeText(`${data.map((verses) => verses[a - 1]).join('\n\n')}\n(${surahName(n, lang)}, ${n}:${a})`)
      setCopied(a)
      setTimeout(() => setCopied(0), 1500)
    } catch {
      // Браузер запретил буфер обмена: просто не показываем галочку.
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader
        back="/quran"
        title={`${n}. ${surah[lang][0]}`}
        subtitle={`${surah[lang][1]}. ${surah.place === 'mecca' ? t.quran.mecca : t.quran.medina}, ${surah.ayahs} ${t.ayahs}`}
      >
        <span lang="ar" className="arabic text-3xl">{surah.ar}</span>
      </PageHeader>

      <div className="bg-card mb-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border p-3 text-sm">
        <TranslationPicker />
        <Button size="sm" variant={audio.current ? 'default' : 'outline'} onClick={() => (audio.current ? audio.stop() : audio.play(1))}>
          {audio.current ? <SquareIcon /> : <PlayIcon />}{audio.current ? t.quran.stop : t.quran.play}
        </Button>
        <label className="flex flex-1 items-center gap-2">
          <span className="whitespace-nowrap">{t.quran.fontSize}</span>
          <input type="range" min={22} max={52} step={2} value={size} onChange={(e) => set({ arabicSize: Number(e.target.value) })} className="accent-primary min-w-24 flex-1" />
        </label>
      </div>
      {audio.error && <p role="alert" className="text-destructive mb-4 text-sm">{t.quran.audioError}</p>}

      {!data ? (
        <Status error={error} retry={retry} />
      ) : (
        <>
          {n !== 1 && n !== 9 && fatiha && (
            <p lang="ar" className="arabic text-gold mb-2 text-center" style={{ fontSize: size }}>{forFont(fatiha[0][0])}</p>
          )}
          <ol>
            {data[0].map((text, i) => {
              const a = i + 1
              const marked = bookmarks.some((b) => b.s === n && b.a === a)
              return (
                <li key={a} id={`ayah-${a}`} data-ayah={a} className={cn('scroll-mt-6 border-b py-5 transition-colors md:scroll-mt-24', audio.current === a && 'bg-accent -mx-3 rounded-xl px-3')}>
                  <p lang="ar" className="arabic" style={{ fontSize: size }}>
                    {forFont(text)} <span className="text-gold whitespace-nowrap">﴿{arabicDigits(a)}﴾</span>
                  </p>
                  {shown.map((l, k) => (
                    <div key={l} className="mt-2">
                      {shown.length > 1 && <span className="text-primary text-xs font-semibold">{LANG_NAMES[l]}</span>}
                      <p lang={l} className="text-[1.05rem] leading-relaxed whitespace-pre-line">{data[k + 1][i]}</p>
                    </div>
                  ))}
                  <div className="text-muted-foreground mt-2 flex items-center gap-1">
                    <span className="mr-auto text-sm tabular-nums">{n}:{a}</span>
                    <Button variant="ghost" size="icon" onClick={() => (audio.current === a ? audio.stop() : audio.play(a))} aria-label={`${audio.current === a ? t.quran.stop : t.quran.play} ${n}:${a}`}>
                      {audio.current === a ? <SquareIcon /> : <PlayIcon />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => copy(a)} aria-label={`${t.copy} ${n}:${a}`}>
                      {copied === a ? <CheckIcon className="text-primary" /> : <CopyIcon />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => toggleBookmark({ s: n, a })} aria-pressed={marked} aria-label={`${t.quran.bookmark} ${n}:${a}`}>
                      <BookmarkIcon className={cn(marked && 'text-gold fill-current')} />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ol>
          {shown.length > 0 && (
            <div className="text-muted-foreground mt-4 text-sm">
              {shown.map((l) => (
                <p key={l}>{LANG_NAMES[l]}: {EDITIONS[l].author}, {EDITIONS[l].source} ({EDITIONS[l].version})</p>
              ))}
              <p>{t.quran.meaning}</p>
            </div>
          )}
        </>
      )}

      <div className="mt-6 flex justify-between gap-2">
        {n > 1 ? <Button asChild variant="outline"><Link to={`/quran/${n - 1}`} aria-label={t.quran.prev}><ChevronLeftIcon />{surahName(n - 1, lang)}</Link></Button> : <span />}
        {n < 114 && <Button asChild variant="outline"><Link to={`/quran/${n + 1}`} aria-label={t.quran.next}>{surahName(n + 1, lang)}<ChevronRightIcon /></Link></Button>}
      </div>
    </div>
  )
}

/** Прокручивает к аяту из адреса (?a=255), когда текст загрузился. */
function useScrollTo(ready: boolean, ayah: number) {
  useEffect(() => {
    if (!ready || ayah <= 1) return
    // Ждём шрифт: до его загрузки высота строк другая и прокрутка промахнётся.
    let alive = true
    document.fonts.ready.then(() => {
      if (alive) document.getElementById(`ayah-${ayah}`)?.scrollIntoView()
    })
    return () => {
      alive = false
    }
  }, [ready, ayah])
}

/** Запоминает верхний видимый аят, когда человек листает сам. */
function useRememberPlace(ready: boolean, n: number) {
  const setLast = useReader((s) => s.setLast)
  useEffect(() => {
    if (!ready) return
    let timer = 0
    let touched = false
    const onInput = () => {
      touched = true
    }
    const onScroll = () => {
      if (!touched) return // прокрутка из кода, а не рукой
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const top = [...document.querySelectorAll<HTMLElement>('[data-ayah]')].find((el) => el.getBoundingClientRect().bottom > 120)
        if (top) setLast({ s: n, a: Number(top.dataset.ayah) })
      }, 300)
    }
    const inputs = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    inputs.forEach((e) => window.addEventListener(e, onInput, { passive: true }))
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      inputs.forEach((e) => window.removeEventListener(e, onInput))
      window.removeEventListener('scroll', onScroll)
    }
  }, [ready, n, setLast])
}

/** Проигрывает аяты подряд, начиная с выбранного. current = 0, если ничего не играет. */
function useAudio(surah: number, total: number) {
  const ref = useRef<HTMLAudioElement | null>(null)
  const [current, setCurrent] = useState(0)
  const [error, setError] = useState(false)

  const stop = () => {
    ref.current?.pause()
    ref.current = null
    setCurrent(0)
  }
  const play = (a: number) => {
    ref.current?.pause()
    const el = new Audio(audioUrl(surah, a))
    ref.current = el
    setCurrent(a)
    setError(false)
    el.onended = () => (a < total ? play(a + 1) : stop())
    el.play().catch(() => {
      // Если включили другой аят, прежний play() тоже отклоняется, это не ошибка.
      if (ref.current !== el) return
      stop()
      setError(true)
    })
    document.getElementById(`ayah-${a}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }
  useEffect(
    () => () => {
      ref.current?.pause()
      ref.current = null
    },
    [],
  )
  return { current, error, play, stop }
}
