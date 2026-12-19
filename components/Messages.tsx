'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/client'
import AvatarImg from './AvatarImg'
const sbc = createClient()
async function shrink(f: File, max = 1280): Promise<Blob> {
  const bmp = await createImageBitmap(f); const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return await new Promise<Blob>((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('x')), 'image/jpeg', 0.85))
}
export default function Messages({ to }: { to?: string }) {
  const [uid, setUid] = useState(''); const [list, setList] = useState<any[]>([]); const [cur, setCur] = useState<any>(null)
  const [msgs, setMsgs] = useState<any[]>([]); const [txt, setTxt] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const [urls, setUrls] = useState<Record<string, string>>({}); const [file, setFile] = useState<File | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const loadList = useCallback(async () => { const { data } = await sbc.rpc('dm_threads_list'); const l = Array.isArray(data) ? data : []; setList(l); return l }, [])
  useEffect(() => {
    sbc.auth.getSession().then(({ data }) => setUid(data.session?.user.id || ''))
    ;(async () => {
      await loadList()
      if (to) { const { data, error } = await sbc.rpc('dm_open', { p_other: to }); if (error) setErr(error.message); else { const t = (await loadList()).find((x: any) => x.id === data); if (t) setCur(t) } }
    })()
    const iv = setInterval(loadList, 10000); return () => clearInterval(iv)
  }, [to, loadList])
  const loadMsgs = useCallback(async (id: string) => {
    const { data } = await sbc.from('dm_messages').select('id,sender_id,body,created_at,read_at,media_path,media_type').eq('thread_id', id).order('created_at', { ascending: true }).limit(200)
    setMsgs(data || [])
    const need = (data || []).map((m: any) => m.media_path).filter((p: any) => p && !urls[p])
    if (need.length) { const { data: sg } = await sbc.storage.from('chat-media').createSignedUrls(need, 3600); const add: Record<string, string> = {}; (sg || []).forEach((x: any) => { if (x.path && x.signedUrl) add[x.path] = x.signedUrl }); setUrls(u => ({ ...u, ...add })) }
    if ((data || []).some((m: any) => !m.read_at && m.sender_id !== uid)) await sbc.rpc('dm_mark_read', { p_thread: id })
  }, [uid, urls])
  useEffect(() => { if (!cur || !uid) return; loadMsgs(cur.id); const iv = setInterval(() => loadMsgs(cur.id), 4000); return () => clearInterval(iv) }, [cur, uid, loadMsgs])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs.length])
  async function send() {
    if ((!txt.trim() && !file) || !cur) return; setBusy(true); setErr('')
    let mp: string | null = null, mt: string | null = null
    if (file) {
      const isVid = file.type.startsWith('video/'), isImg = file.type.startsWith('image/')
      if (!isVid && !isImg) { setBusy(false); return setErr('المرفق لازم يكون صورة أو فيديو') }
      if (isVid && file.size > 25e6) { setBusy(false); return setErr('الفيديو أكبر من 25MB') }
      let body: Blob = file; let ext = isVid ? (file.type === 'video/webm' ? 'webm' : file.type === 'video/quicktime' ? 'mov' : 'mp4') : 'jpg'
      if (isImg) { try { body = await shrink(file) } catch { setBusy(false); return setErr('تعذّر قراءة الصورة') } }
      const path = `${cur.id}/${uid}/${Date.now()}.${ext}`
      const up = await sbc.storage.from('chat-media').upload(path, body, { contentType: isVid ? file.type : 'image/jpeg' })
      if (up.error) { setBusy(false); return setErr('تعذّر رفع المرفق: ' + up.error.message) }
      mp = path; mt = isVid ? 'video' : 'image'
    }
    const { error } = await sbc.rpc('dm_send', { p_thread: cur.id, p_body: txt, p_media_path: mp, p_media_type: mt }); setBusy(false)
    if (error) return setErr(error.message)
    setTxt(''); setFile(null); loadMsgs(cur.id); loadList()
  }
  if (cur) return <div>
    <div className="row" style={{ marginBottom: 8 }}><button className="btn o" onClick={() => { setCur(null); setMsgs([]); loadList() }}>→ الرسائل</button>
      <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><AvatarImg src={cur.avatar} size={36} emoji="👤" /><b>{cur.name}</b></span></div>
    <p className="mu" style={{ fontSize: 12 }}>للحفاظ على حقك: اتفق وادفع وسلّم داخل المنصة فقط. الإدارة قد تراجع المحادثة عند أي نزاع.</p>
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, minHeight: 240, maxHeight: '55vh', overflowY: 'auto' }}>
      {!msgs.length && <p className="mu">ابدأ المحادثة بأول رسالة.</p>}
      {msgs.map((m: any) => { const mine = m.sender_id === uid; const u = m.media_path ? urls[m.media_path] : ''
        return <div key={m.id} style={{ maxWidth: '82%', marginInlineStart: mine ? 'auto' : 0, background: mine ? 'var(--p)' : 'rgba(255,255,255,.08)', color: mine ? '#fff' : 'inherit', borderRadius: 12, padding: '6px 10px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {m.media_path && (u ? (m.media_type === 'video' ? <video src={u} controls playsInline preload="metadata" style={{ width: '100%', borderRadius: 8 }} /> : <a href={u} target="_blank" rel="noopener noreferrer"><img src={u} alt="" style={{ width: '100%', borderRadius: 8 }} /></a>) : <span className="mu">جارٍ تحميل المرفق...</span>)}
          {m.body}<div style={{ fontSize: 10, opacity: 0.7 }}>{new Date(m.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}{mine && m.read_at ? ' ✓✓' : ''}</div></div> })}
      <div ref={end} /></div>
    {file && <p className="mu">📎 {file.name} <button className="btn o" style={{ padding: '0 8px' }} onClick={() => setFile(null)}>✕</button></p>}
    <div className="row" style={{ marginTop: 8 }}>
      <label className="btn o" style={{ cursor: 'pointer' }}>📎<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" style={{ display: 'none' }} onChange={e => { setFile(e.target.files?.[0] || null); e.target.value = '' }} /></label>
      <input style={{ flex: 1 }} value={txt} maxLength={1000} placeholder="اكتب رسالة..." onChange={e => setTxt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send() }} />
      <button className="btn" disabled={busy || (!txt.trim() && !file)} onClick={send}>{busy ? '...' : 'إرسال'}</button></div>
    {err && <p className="mu" role="status">{err}</p>}</div>
  return <div>{err && <div className="card"><p>{err}</p></div>}
    {!list.length && !err && <div className="card mu">لا توجد محادثات بعد. تبدأ المراسلة بعد تقديم المبدع على إحدى حملات المعلن، من زر «💬 راسل».</div>}
    {list.map((t: any) => <div key={t.id} className="card row" style={{ cursor: 'pointer' }} onClick={() => setCur(t)}>
      <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><AvatarImg src={t.avatar} size={44} emoji="👤" /><span><b>{t.name}</b><br /><span className="mu">{String(t.last_body || '').slice(0, 50)}</span></span></span>
      {Number(t.unread) > 0 && <span className="badge">{t.unread}</span>}</div>)}</div>
}
