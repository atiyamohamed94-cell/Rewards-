'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/client'
const sbc = createClient()
async function shrink(f: File, max = 1000): Promise<Blob> {
  const bmp = await createImageBitmap(f); const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return await new Promise<Blob>((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('x')), 'image/jpeg', 0.85))
}
export default function BannerEdit({ b }: any) {
  const r = useRouter()
  const [on, setOn] = useState(!!b?.enabled); const [t, setT] = useState(b?.text || ''); const [l, setL] = useState(b?.link || ''); const [img, setImg] = useState(b?.image_url || '')
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  async function pick(f?: File) {
    if (!f) return; setBusy(true); setMsg('')
    try {
      const { data: { session } } = await sbc.auth.getSession(); const uid = session?.user.id; if (!uid) throw new Error('x')
      const blob = await shrink(f); const path = `${uid}/banner-${Date.now()}.jpg`
      const u = await sbc.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg' }); if (u.error) throw u.error
      setImg(sbc.storage.from('avatars').getPublicUrl(path).data.publicUrl); setMsg('تم رفع الصورة، اضغط حفظ')
    } catch (e: any) { setMsg('تعذّر رفع الصورة: ' + (e?.message || '')) }
    setBusy(false)
  }
  async function save() {
    if (l && !/^https?:\/\//i.test(l) && !l.startsWith('/')) return setMsg('الرابط لازم يبدأ بـ https:// أو /')
    setBusy(true); setMsg('')
    const { error } = await sbc.from('site_banner').update({ enabled: on, text: t.trim().slice(0, 120), link: l.trim(), image_url: img, updated_at: new Date().toISOString() }).eq('id', 1)
    if (!error) await sbc.from('admin_logs').insert({ action: 'banner_update', target_type: 'site_banner', details: { enabled: on } })
    setBusy(false); setMsg(error ? error.message : 'تم الحفظ ✓'); if (!error) r.refresh()
  }
  return <div className="card"><h3>بانر المنصة</h3>
    <p className="mu">شريط صغير أسفل صفحات المعلنين والكليبرز، ويقدروا يقفلوه. للإعلان عن حملة أو خبر.</p>
    <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={on} onChange={e => setOn(e.target.checked)} /> تشغيل البانر</label>
    <label>الصورة (اختياري، تتصغّر تلقائيًا)</label><input type="file" accept="image/*" disabled={busy} onChange={e => pick(e.target.files?.[0])} />
    {img && <><img src={img} alt="" style={{ width: '100%', maxHeight: 110, objectFit: 'cover', borderRadius: 8 }} /><button className="btn o" onClick={() => setImg('')}>حذف الصورة</button></>}
    <label>النص (حتى 120 حرفًا، اختياري مع الصورة)</label><input value={t} maxLength={120} onChange={e => setT(e.target.value)} />
    <label>الرابط (اختياري: https://... أو /creator/campaigns)</label><input dir="ltr" value={l} onChange={e => setL(e.target.value)} />
    <button className="btn" disabled={busy} onClick={save}>حفظ</button>{msg && <p className="mu" role="status">{msg}</p>}</div>
}
