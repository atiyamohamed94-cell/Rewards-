'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/client'
const sbc = createClient()
const REASONS = ['الهاشتاج أو المنشن ناقص', 'جودة الصوت أو الصورة ضعيفة', 'الفيديو لا يطابق وصف الحملة', 'مدة الفيديو غير مناسبة', 'لا يلتزم بالإرشادات']
export default function ReviewSub({ id }: { id: string }) {
  const r = useRouter(); const [mode, setMode] = useState<'' | 'revision_requested' | 'rejected'>(''); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  async function send(decision: string, n: string | null) {
    setBusy(true); setMsg('')
    const { error } = await sbc.rpc('review_submission', { p_sub: id, p_decision: decision, p_note: n }); setBusy(false)
    if (error) return setMsg(error.message); r.refresh()
  }
  if (!mode) return <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
    <button className="btn" disabled={busy} onClick={() => send('approved', null)}>قبول</button>
    <button className="btn o" onClick={() => setMode('revision_requested')}>طلب تعديل</button>
    <button className="btn" style={{ background: '#dc2626' }} onClick={() => setMode('rejected')}>رفض</button>{msg && <span className="mu"> {msg}</span>}</span>
  return <div style={{ width: '100%' }}>
    <p className="mu" style={{ margin: '6px 0' }}>{mode === 'rejected' ? 'سبب الرفض (يظهر للمبدع):' : 'المطلوب تعديله (يظهر للمبدع):'}</p>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{REASONS.map(x => <button key={x} className="btn o" style={{ padding: '2px 8px', fontSize: 12 }} onClick={() => setNote(n => n ? n + '، ' + x : x)}>{x}</button>)}</div>
    <textarea rows={2} value={note} maxLength={300} onChange={e => setNote(e.target.value)} placeholder="اكتب السبب بوضوح (5 أحرف على الأقل)" />
    <button className="btn" disabled={busy || note.trim().length < 5} onClick={() => send(mode, note.trim())}>{mode === 'rejected' ? 'تأكيد الرفض' : 'إرسال طلب التعديل'}</button>{' '}
    <button className="btn o" onClick={() => { setMode(''); setNote('') }}>رجوع</button>{msg && <p className="mu">{msg}</p>}</div>
}
