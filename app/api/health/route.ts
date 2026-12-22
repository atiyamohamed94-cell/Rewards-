import { NextResponse } from 'next/server'
import { sb } from '@/lib/server'
export const dynamic = 'force-dynamic'
export async function GET() {
  try {
    const s = await sb(); const { error } = await s.from('platform_settings').select('key').eq('key', 'support_contact').limit(1)
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ ok: false }, { status: 503 }) }
}
