export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { testimonials } from '@/drizzle/schema'
import { eq, desc } from 'drizzle-orm'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.visible, true))
      .orderBy(desc(testimonials.created_at))

    return NextResponse.json(rows)
  } catch (err) {
    // The CMS is optional: no database (or an unreachable one) means no quotes,
    // not a failed request on every home load. Only a configured DB is worth a log line.
    if (process.env.DATABASE_URL) console.error('GET /api/testimonials failed', err)
    return NextResponse.json([])
  }
}
