export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { testimonials } from '@/drizzle/schema'
import { eq, desc } from 'drizzle-orm'

export const runtime = 'nodejs'

export async function GET() {
  // The quotes are optional: without a database their sections stay hidden, so
  // answer with none instead of a 500 in every visitor's console.
  try {
    const rows = await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.visible, true))
      .orderBy(desc(testimonials.created_at))

    return NextResponse.json(rows)
  } catch (err) {
    console.error('testimonials: query failed', err)
    return NextResponse.json([])
  }
}
