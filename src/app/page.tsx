import Generator from './generator'
import GitHub from './github'
import ThemeToggle from './theme'
import { DESCRIPTION, SITE } from '@/lib/site'

const ld = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'UUID Generator',
  url: SITE,
  description: DESCRIPTION,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  author: { '@type': 'Person', name: 'Gokhul', url: 'https://gokhul.dev' },
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="mb-7 flex items-center justify-between gap-4">
        <h1 className="text-[30px] leading-none font-extrabold tracking-[-0.03em] sm:text-[40px]">UUID generator</h1>
        <div className="flex shrink-0 items-center gap-2">
          <GitHub />
          <ThemeToggle />
        </div>
      </header>
      <Generator />
    </>
  )
}
