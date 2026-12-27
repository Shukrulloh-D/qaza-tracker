import { useSettings, type Theme } from '@/store/settings'

const system = window.matchMedia('(prefers-color-scheme: dark)')

const apply = (theme: Theme) =>
  document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && system.matches))

/** Вызывается один раз до первого рендера, чтобы экран не мигнул светлым. */
export function initTheme() {
  const { theme, lang } = useSettings.getState()
  apply(theme)
  document.documentElement.lang = lang
  useSettings.subscribe((s) => {
    apply(s.theme)
    document.documentElement.lang = s.lang
  })
  system.addEventListener('change', () => apply(useSettings.getState().theme))
}
