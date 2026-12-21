import { TIPS } from '@/lib/tips'
export default function P() {
  return <><h2>💡 نصايح لرفع مشاهداتك</h2>
    <p className="mu">نصايح عملية للتصوير والمونتاج والنشر. مفيش حد يضمن نتيجة، لكن دي الحاجات اللي بتفرق غالبًا.</p>
    {TIPS.map((s, i) => <details className="card" key={s.title} open={i === 0}><summary><b>{s.icon} {s.title}</b></summary>
      {s.items.map(x => <div key={x.t} style={{ marginTop: 10 }}><b>{x.t}</b><p className="mu" style={{ margin: '2px 0 0' }}>{x.b}</p></div>)}</details>)}</>
}
