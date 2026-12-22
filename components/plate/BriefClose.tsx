import ContactForm from '@/components/contact/ContactForm'
import type { BriefEntry } from '@/lib/brief-shared'

/**
 * Act 6, the one turn onto Ink: whatever the visitor marked while browsing is
 * already listed here and already written into the message. They add a line
 * and send. Without a selection it is simply the inquiry form.
 */
export default function BriefClose({ catalog }: { catalog: BriefEntry[] }) {
  return (
    <section id="contact" aria-labelledby="brief-title" className="stage-scope px-6 md:px-20 py-32 md:py-48">
      <div className="grid grid-cols-12 gap-x-6 gap-y-16">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="brief-title" className="font-serif text-display text-fg" style={{ fontWeight: 400 }}>
            My brief, already written.
          </h2>
          <p className="mt-8 max-w-[34ch] font-sans text-body-sm text-fg/75">
            Every series you marked with + Brief is listed and sits in the message. Add a line about the work and send it. I reply within 24 hours, Cairo time.
          </p>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <ContactForm catalog={catalog} />
        </div>
      </div>
    </section>
  )
}
