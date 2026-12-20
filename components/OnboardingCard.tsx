import Link from 'next/link'
import { sb } from '@/lib/server'
export default async function OnboardingCard() {
  const s = await sb(); const { data: o } = await s.rpc('my_onboarding')
  if (!o || !Array.isArray(o.steps) || o.done >= o.total) return null
  const next: any = o.steps.find((x: any) => !x.done && x.required) || o.steps.find((x: any) => !x.done)
  return <div className="card" style={{ borderColor: 'var(--p)' }}>
    <div className="row"><b>أكمل حسابك ({o.done} من {o.total})</b>{next && <Link className="btn" href={next.href}>{next.title} ←</Link>}</div>
    <div className="bar" style={{ margin: '8px 0' }}><i style={{ width: (o.done / o.total * 100) + '%' }} /></div>
    <details><summary className="mu">تفاصيل الخطوات</summary>
      {o.steps.map((x: any) => <p key={x.key} style={{ margin: '6px 0' }}>{x.done ? '✅' : x.required ? '⚠️' : '⬜'} <b>{x.title}</b>{!x.done && <span className="mu"> — {x.why}</span>}</p>)}</details></div>
}
