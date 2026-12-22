import type { Metadata } from 'next'
import Link from 'next/link'
import Public from '@/components/Public'
import { sb } from '@/lib/server'
export const dynamic = 'force-dynamic'
const M: any = { instapay: 'InstaPay', ewallet: 'محفظة إلكترونية' }
async function load(t: string) {
  if (!/^[0-9a-f]{16}$/i.test(t)) return null
  const s = await sb(); const { data } = await s.rpc('get_payout_share', { p_token: t })
  return (data || null) as any
}
export async function generateMetadata({ params }: any): Promise<Metadata> {
  const p = await load((await params).token)
  if (!p) return { title: 'الإثبات غير متاح', robots: { index: false } }
  const title = `تحويل ${Number(p.amount).toLocaleString('ar-EG')} ج.م تم بنجاح على Content Hub`
  return { title, description: 'إثبات تحويل موثّق صادر من المنصة', robots: { index: false }, openGraph: { title, description: 'إثبات تحويل موثّق صادر من المنصة', type: 'website' } }
}
export default async function P({ params, searchParams }: any) {
  const p = await load((await params).token); const sp = await searchParams
  const ref = typeof sp?.ref === 'string' && /^[A-Za-z0-9]{8}$/.test(sp.ref) ? sp.ref : ''
  if (!p) return <Public><div className="card"><p>هذا الإثبات غير متاح أو غير صحيح.</p><Link className="btn" href="/">الصفحة الرئيسية</Link></div></Public>
  return <Public>
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 44 }}>✅</div><h2 style={{ margin: '4px 0' }}>تحويل مؤكد</h2>
      <div className="kpi g" style={{ fontSize: 40 }}>{Number(p.amount).toLocaleString('ar-EG')} ج.م</div>
      <p className="mu">عبر {M[p.method] || p.method} · {new Date(p.at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p className="mu">هذا الإثبات صادر من منصة Content Hub، ويمكن لأي شخص التحقق منه من هذه الصفحة.</p></div>
    <Link className="btn" style={{ width: '100%' }} href={`/register${ref ? `?ref=${ref}` : ''}`}>سجّل واكسب من صناعة المحتوى</Link>
  </Public>
}
