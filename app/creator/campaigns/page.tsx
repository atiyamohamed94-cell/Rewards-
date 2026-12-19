import Link from 'next/link'
import { sb, egp } from '@/lib/server'
import Pager from '@/components/Pager'
import CreatorStrip from '@/components/CreatorStrip'
import { Cover, reward } from '@/components/Campaign'
export const dynamic = 'force-dynamic'
export default async function P({ searchParams }: any) {
  const sp = await searchParams; const page = Math.max(1, +sp.page || 1); const PS = 9; const s = await sb()
  let q = s.from('campaigns').select('*', { count: 'exact' }).eq('status', 'active')
  if (sp.q) q = q.ilike('title', `%${String(sp.q).replace(/[%,()]/g, '')}%`)
  if (sp.type) q = q.eq('campaign_type', sp.type); if (sp.comp) q = q.eq('compensation_type', sp.comp); if (sp.pl) q = q.contains('platforms', [sp.pl])
  q = sp.sort === 'cpm' ? q.order('cpm_rate', { ascending: false }) : q.order('created_at', { ascending: false })
  const { data: cs, count } = await q.range((page - 1) * PS, page * PS - 1)
  const { data: mine } = await s.from('campaign_applications').select('campaign_id,status')
  const st: any = Object.fromEntries((mine || []).map((a: any) => [a.campaign_id, a.status]))
  return <><CreatorStrip /><h2>الحملات المتاحة</h2>
    <form className="card"><input name="q" defaultValue={sp.q} placeholder="ابحث عن حملة..." />
      <div className="grid"><select name="type" defaultValue={sp.type || ''}><option value="">كل الأنواع</option>{['clipping', 'ugc', 'influencer', 'posting'].map(x => <option key={x}>{x}</option>)}</select>
        <select name="comp" defaultValue={sp.comp || ''}><option value="">كل المكافآت</option>{['fixed', 'cpm', 'hybrid'].map(x => <option key={x}>{x}</option>)}</select>
        <select name="pl" defaultValue={sp.pl || ''}><option value="">كل المنصات</option>{['tiktok', 'instagram', 'youtube', 'facebook'].map(x => <option key={x}>{x}</option>)}</select>
        <select name="sort" defaultValue={sp.sort || ''}><option value="">الأحدث</option><option value="cpm">الأعلى سعرًا للألف</option></select></div>
      <button className="btn">تطبيق</button></form>
    {!cs?.length && <div className="card mu">لا توجد حملات مطابقة.</div>}
    <div className="grid">{cs?.map((c: any) => { const pct = c.funded_amount > 0 ? Math.min(100, Math.round(c.spent_amount / c.funded_amount * 100)) : 0
      return <Link href={`/creator/campaigns/${c.id}`} className="card" key={c.id} style={{ display: 'block' }}><Cover c={c} /><div className="row" style={{ marginTop: 10 }}><b>{c.brand_name}</b><span className="badge">{c.campaign_type}</span></div><h3 style={{ margin: '4px 0' }}>{c.title}</h3>
        <p className="mu">{reward(c)}</p><div className="bar"><i style={{ width: pct + '%' }} /></div><p className="mu">تم صرف {pct}% من التمويل</p>
        {st[c.id] ? <span className="badge">{st[c.id] === 'accepted' ? '✓ منضم' : 'طلبك قيد المراجعة'}</span> : <span className="btn s">التفاصيل والانضمام</span>}</Link> })}</div>
    <Pager page={page} total={count} ps={PS} sp={sp} base="/creator/campaigns" /></>
}
