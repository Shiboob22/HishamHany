import Image from 'next/image'
import Link from 'next/link'

/** The still: a portrait and a plain label. Nothing moves, on purpose. */
export default function Photographer() {
  return (
    <section id="photographer" aria-labelledby="photographer-title" className="grid grid-cols-12 gap-x-6 px-6 md:px-20 py-32 lg:py-44">
      <div className="col-span-12 lg:col-span-5">
        <div className="plate-frame aspect-[4/5] w-full">
          <Image
            src="/images/hisham-portrait-v4.jpg"
            alt="Hisham Hany holding a camera"
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
      <div className="col-span-12 lg:col-span-5 lg:col-start-8 mt-10 lg:mt-0 lg:self-end">
        <p className="font-sans text-label-sm uppercase text-muted mb-6">The photographer</p>
        <h2 id="photographer-title" className="font-serif text-display-sm text-fg" style={{ fontWeight: 400 }}>
          I am a photographer in Cairo.
        </h2>
        <p className="mt-6 font-sans text-body-sm text-muted max-w-measure">
          I work in fashion, automotive, editorial and commercial photography, worldwide by commission.
        </p>
        <p className="mt-10 flex gap-8 font-sans text-label-sm uppercase">
          <Link href="/about" className="link-underline text-fg">About</Link>
          <Link href="/services" className="link-underline text-fg">Services</Link>
        </p>
      </div>
    </section>
  )
}
