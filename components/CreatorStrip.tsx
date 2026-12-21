import Link from 'next/link'
import { sb } from '@/lib/server'
import { levelOf } from '@/lib/levels'
import { Cover, reward } from '@/components/Campaign'
import { FLAT } from '@/lib/tips'
export default async function CreatorStrip() {
  const s = await sb(); const user = (await s.auth.getSession()).data.session?.user
  if (!user) return null
  const [subs, streak, badges, star, fc] = await Promise.all([
    s.from('submissions').select('paid_views').eq('creator_id', user.id).eq('status', 'approved'),
    s.rpc('my_streak'), s.rpc('creator_badges', { p_id: user.id }), s.rpc('get_leaderboard', { p_period: 'week', p_limit: 1 }),
    s.from('featured_campaign').select('campaign_id').eq('id', 1).maybeSingle()])
  const tot = (subs.data || []).reduce((a: number, x: any) => a + Number(x.paid_views), 0); const { l, n } = levelOf(tot)
  const fcamp: any = fc.data?.campaign_id ? (await s.from('campaigns').select('*').eq('id', fc.data.campaign_id).eq('status', 'active').maybeSingle()).data : null
  const top: any = Array.isArray(star.data) ? star.data[0] : null; const days = Number(streak.data || 0)
  return <>
    {fcamp && <Link href={`/creator/campaigns/${fcamp.id}`} className="card" style={{ display: 'block', borderColor: 'var(--p)' }}>
      <div className="mu">📌 حملة اليوم</div><Cover c={fcamp} h={110} />
      <b style={{ display: 'block', marginTop: 8 }}>{fcamp.brand_name} — {fcamp.title}</b>{reward(fcamp) && <p className="mu" style={{ margin: 0 }}>{reward(fcamp)}</p>}</Link>}
    <div className="card"><div className="row"><b>{l.i} مستوى {l.ar}</b><span className="mu">{days > 0 ? `🔥 ${days} يوم متتالي` : 'ادخل يوميًا لتبدأ سلسلة 🔥'}</span></div>
      {n ? <><div className="bar" style={{ margin: '8px 0' }}><i style={{ width: Math.min(100, (tot - l.min) / (n.min - l.min) * 100) + '%' }} /></div>
        <p className="mu" style={{ margin: 0 }}>باقي {(n.min - tot).toLocaleString('ar-EG')} مشاهدة للوصول إلى {n.i} {n.ar}</p></> : <p className="mu">وصلت لأعلى مستوى 👑</p>}
      {Array.isArray(badges.data) && <p style={{ marginTop: 10 }}>{badges.data.map((b: any) => <span key={b.key} className="pill" title={b.hint} style={{ opacity: b.got ? 1 : 0.35 }}>{b.icon} {b.title}</span>)}</p>}</div>
    {top && <div className="card row"><span>👑 نجم الأسبوع: <b>{top.display_name}</b></span><span className="mu">{Number(top.total_views).toLocaleString('ar-EG')} مشاهدة</span></div>}
    {(() => { const tp = FLAT[Math.floor(Date.now() / 86400000) % FLAT.length]; return <Link href="/creator/tips" className="card" style={{ display: 'block' }}><div className="mu">💡 نصيحة اليوم</div><b>{tp.icon} {tp.t}</b><p className="mu" style={{ margin: '2px 0 0' }}>{tp.b}</p></Link> })()}
  </>
}
