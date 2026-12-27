import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { SITE, SITE_URL, personJsonLd } from '@/lib/site'
import { LOAD } from '@/animations/tokens'
import { SettingsProvider } from '@/components/SettingsProvider'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

// Fonts are self-hosted (latin variable woff2 from Google Fonts, OFL) so the
// build never fetches from Google: a bad Google response once failed a
// production build inside next/font/google.

// Display face — high-contrast didone for the editorial headlines.
const bodoni = localFont({
  src: [
    { path: './fonts/BodoniModa.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/BodoniModa-Italic.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
  // No fallback-metric override for Bodoni; `display: swap` still applies.
  adjustFontFallback: false,
})

// Label / body face — a monospaced grotesque for the atelier captions.
const splineMono = localFont({
  src: [
    { path: './fonts/SplineSansMono.woff2', weight: '400 600', style: 'normal' },
    { path: './fonts/SplineSansMono-Italic.woff2', weight: '400 600', style: 'italic' },
  ],
  variable: '--font-mono',
  display: 'swap',
  // The default Arial metric override would be wrong for a monospace face.
  adjustFontFallback: false,
})

/**
 * Pre-hydration theme + knobs bootstrap. Runs synchronously before paint so the
 * correct theme/accent/intensity are applied with no flash. Reads a manual
 * choice from localStorage('hh-theme') first, else the OS preference. Mirrored
 * by SettingsProvider once React hydrates.
 */
const themeBootstrap = `(function(){try{
  var d=document.documentElement; d.dataset.js='1';
  var ls=localStorage;
  var t=ls.getItem('hh-theme');
  if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
  d.dataset.theme=t;
  var a=ls.getItem('hh-accent'); if(a){d.style.setProperty('--accent-rgb',a);}
  var i=ls.getItem('hh-intensity')||'balanced'; d.dataset.intensity=i;
  d.style.setProperty('--motion-intensity', i==='subtle'?'0.6':i==='bold'?'1.5':'1');
}catch(e){}})();`

/**
 * Home intro state + failsafes (see .intro-overlay in globals.css). The intro
 * only runs on a fresh navigation to "/" with no hash and motion allowed —
 * never on reload, back/forward or a deep link, where the reader expects to be
 * put straight back where they were, and only once in this tab's session.
 *
 * Two timers guarantee nobody waits behind an ink curtain: if JS hasn't claimed
 * the intro by LOAD.maxWait there is no time left to play it, so the page shows;
 * a claimed one ends at LOAD.cap whatever happens. LOAD.failsafe drops data-js
 * when React never hydrated (e.g. a chunk failed to load), releasing every
 * data-js-gated starting state site-wide.
 */
const introBootstrap = `(function(){try{
  var d=document.documentElement;
  var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  var type=nav?nav.type:'navigate';
  var ok=location.pathname==='/'&&!location.hash&&type==='navigate'&&matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if(ok){var seen=null;try{seen=sessionStorage.getItem('hh-intro');sessionStorage.setItem('hh-intro','1');}catch(e){}if(!seen){
    d.dataset.intro='full';window.__hhIntroAt=performance.now();
    setTimeout(function(){if(d.dataset.intro==='full'){d.dataset.intro='done';}},${LOAD.maxWait * 1000});
    setTimeout(function(){if(d.dataset.intro==='run'){d.dataset.intro='done';}},${LOAD.cap * 1000});
  }}
  setTimeout(function(){if(!window.__hhHydrated){delete d.dataset.js;}},${LOAD.failsafe * 1000});
}catch(e){}})();`

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE.title,
  description: SITE.description,
  keywords: ['fashion photography', 'automotive photography', 'commercial photographer', 'Cairo photographer', 'editorial photography', 'brand photography'],
  alternates: { canonical: '/' },
  openGraph: {
    title: SITE.title,
    description: 'Where light becomes language.',
    type: 'website',
    url: SITE_URL,
    siteName: SITE.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.title,
    description: 'Where light becomes language.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bodoni.variable} ${splineMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Apply theme before paint — prevents a flash of the wrong palette. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <script dangerouslySetInnerHTML={{ __html: introBootstrap }} />
      </head>
      <body className="grain antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
        <SettingsProvider>{children}</SettingsProvider>
        <Analytics />
      </body>
    </html>
  )
}
