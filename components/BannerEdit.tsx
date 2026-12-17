'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/client'
const sbc = createClient()
export default function BannerEdit({ b }: any) {
  const r = useRouter()
  const [on, setOn] = useState(!!b?.enabled); const [t, setT] = useState(b?.text || ''); const [l, setL] = useState(b?.link || '')
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  async function save() {
    if (l && !/^https?:\/\//i.test(l) && !l.startsWith('/')) return setMsg('الرابط لازم يبدأ بـ https:// أو /')
    setBusy(true); setMsg('')
    const { error } = await sbc.from('site_banner').update({ enabled: on, text: t.trim().slice(0, 120), link: l.trim(), updated_at: new Date().toISOString() }).eq('id', 1)
    if (!error) await sbc.from('admin_logs').insert({ action: 'banner_update', target_type: 'site_banner', details: { enabled: on } })
    setBusy(false); setMsg(error ? error.message : 'تم الحفظ ✓'); if (!error) r.refresh()
  }
  return <div className="card"><h3>بانر المنصة</h3>
    <p className="mu">شريط صغير يظهر أسفل صفحات المعلنين والكليبرز، ويقدرون يغلقوه. استخدمه للإعلان عن حملة مميزة أو خبر.</p>
    <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={on} onChange={e => setOn(e.target.checked)} /> تشغيل البانر</label>
    <label>النص (حتى 120 حرفًا)</label><input value={t} maxLength={120} onChange={e => setT(e.target.value)} />
    <label>الرابط (اختياري: https://... أو /creator/campaigns)</label><input dir="ltr" value={l} onChange={e => setL(e.target.value)} />
    <button className="btn" disabled={busy} onClick={save}>حفظ</button>{msg && <p className="mu" role="status">{msg}</p>}</div>
}
