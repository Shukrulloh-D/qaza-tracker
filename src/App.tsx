import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'

import { Layout } from '@/components/Layout'
import { useT } from '@/i18n'
import { HomePage } from '@/pages/HomePage'

// lazy: код каждого раздела загружается, только когда его открыли.
const PrayerPage = lazy(() => import('@/pages/PrayerPage'))
const QuranPage = lazy(() => import('@/pages/QuranPage'))
const SurahPage = lazy(() => import('@/pages/SurahPage'))
const QazaPage = lazy(() => import('@/pages/QazaPage'))
const MorePage = lazy(() => import('@/pages/MorePage'))
const NamesPage = lazy(() => import('@/pages/NamesPage'))
const HadithPage = lazy(() => import('@/pages/HadithPage'))
const DuasPage = lazy(() => import('@/pages/DuasPage'))
const StoriesPage = lazy(() => import('@/pages/StoriesPage'))
const StoryPage = lazy(() => import('@/pages/StoryPage'))
const TasbihPage = lazy(() => import('@/pages/TasbihPage'))
const CalendarPage = lazy(() => import('@/pages/CalendarPage'))
const QiblaPage = lazy(() => import('@/pages/QiblaPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const SourcesPage = lazy(() => import('@/pages/SourcesPage'))

export default function App() {
  const t = useT()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    document.title = t.appName
  }, [t])

  return (
    <Layout>
      <Suspense fallback={<p className="text-muted-foreground py-10 text-center">{t.loading}</p>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/prayer" element={<PrayerPage />} />
          <Route path="/quran" element={<QuranPage />} />
          <Route path="/quran/:surah" element={<SurahPage />} />
          <Route path="/qaza" element={<QazaPage />} />
          <Route path="/more" element={<MorePage />} />
          <Route path="/names" element={<NamesPage />} />
          <Route path="/hadith" element={<HadithPage />} />
          <Route path="/hadith/:category" element={<HadithPage />} />
          <Route path="/duas" element={<DuasPage />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/stories/:id" element={<StoryPage />} />
          <Route path="/tasbih" element={<TasbihPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/qibla" element={<QiblaPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
    </Layout>
  )
}
