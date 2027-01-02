import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { SITE, SITE_URL, THEME_COLOR, personJsonLd } from '@/lib/site'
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
  var m=document.createElement('meta'); m.name='theme-color'; m.content=t==='dark'?'${THEME_COLOR.dark}':'${THEME_COLOR.light}'; document.head.appendChild(m);
  var a=ls.getItem('hh-accent'); if(a){d.style.setProperty('--accent-rgb',a);}
  var i=ls.getItem('hh-intensity')||'balanced'; d.dataset.intensity=i;
  d.style.setProperty('--motion-intensity', i==='subtle'?'0.6':i==='bold'?'1.5':'1');
}catch(e){}})();`

/**
 * Home intro state + failsafes (see .intro-overlay in globals.css). The intro
 * only runs on a fresh navigation to "/" with no hash and motion allowed —
 * never on reload, back/forward or a deep link, where the reader expects to be
 * put straight back where they were. "full" the first time in this tab's
 * session, "short" (the opening alone, assets cached) after that.
 *
 * Two timers guarantee nobody is ever left behind an ink curtain: if JS never
 * claims the intro by LOAD.failsafe the page is forced to its finished state,
 * and a claimed intro that stalls gets LOAD.watchdog more before the same.
 * The first timer also drops data-js when React never hydrated (e.g. a chunk
 * failed to load), releasing every data-js-gated starting state site-wide.
 * Printing drops it too, for as long as the page is on paper.
 */
const introBootstrap = `(function(){try{
  var d=document.documentElement;
  var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
  var type=nav?nav.type:'navigate';
  var ok=location.pathname==='/'&&!location.hash&&type==='navigate'&&matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if(ok){var seen=null;try{seen=sessionStorage.getItem('hh-intro');}catch(e){}d.dataset.intro=seen?'short':'full';}
  setTimeout(function(){
    if(!window.__hhHydrated){delete d.dataset.js;}
    var s=d.dataset.intro; if(s==='full'||s==='short'){d.dataset.intro='done';}
  },${Math.round(LOAD.failsafe * 1000)});
  var js; addEventListener('beforeprint',function(){js=d.dataset.js;delete d.dataset.js;});
  addEventListener('afterprint',function(){if(js)d.dataset.js=js;});
  setTimeout(function(){if(d.dataset.intro==='run'){d.dataset.intro='done';}},${Math.round((LOAD.failsafe + LOAD.watchdog) * 1000)});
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
    card: 'summary_large_image', // title, text and image follow each page's openGraph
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
