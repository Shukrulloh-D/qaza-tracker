import { PageHeader } from '@/components/PageHeader'
import { SectionGrid } from '@/components/SectionGrid'
import { useT } from '@/i18n'

export default function MorePage() {
  const t = useT()
  return (
    <>
      <PageHeader title={t.nav.more} />
      <SectionGrid keys={['names', 'hadith', 'duas', 'stories', 'tasbih', 'calendar', 'qibla', 'settings', 'sources']} />
    </>
  )
}
