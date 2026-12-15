import type { Metadata } from 'next'
import { Bricolage_Grotesque, Martian_Mono } from 'next/font/google'
import Script from 'next/script'
import { DESCRIPTION, SITE, TITLE } from '@/lib/site'
import './globals.css'

// bundled at build time: no font requests at runtime
const sans = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage' })
const mono = Martian_Mono({ subsets: ['latin'], variable: '--font-martian', axes: ['wdth'] })

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: 'UUID Generator', title: TITLE, description: DESCRIPTION },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
  authors: [{ name: 'Gokhul', url: 'https://gokhul.dev' }],
  creator: 'Gokhul',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* apply a saved theme before first paint, so there is no flash */}
        <script dangerouslySetInnerHTML={{ __html: 'try{var t=localStorage.theme;if(t)document.documentElement.dataset.theme=t}catch(e){}' }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <main className="mx-auto w-full max-w-[720px] flex-1 px-4 pt-8 pb-12 sm:px-6 sm:pt-14">{children}</main>
        <footer className="mx-auto w-full max-w-[720px] px-4 pb-8 sm:px-6">
          <gokhul-badge>
            <a href="https://gokhul.dev">Gokhul</a>
          </gokhul-badge>
        </footer>
        <Script src="https://www.gokhul.dev/badge.js" strategy="lazyOnload" />
      </body>
    </html>
  )
}
