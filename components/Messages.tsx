'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/client'
import AvatarImg from './AvatarImg'
const sbc = createClient()
export default function Messages({ to }: { to?: string }) {
  const [uid, setUid] = useState(''); const [list, setList] = useState<any[]>([]); const [cur, setCur] = useState<any>(null)
  const [msgs, setMsgs] = useState<any[]>([]); const [txt, setTxt] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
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
    const { data } = await sbc.from('dm_messages').select('id,sender_id,body,created_at,read_at').eq('thread_id', id).order('created_at', { ascending: true }).limit(200)
    setMsgs(data || []); if ((data || []).some((m: any) => !m.read_at && m.sender_id !== uid)) await sbc.rpc('dm_mark_read', { p_thread: id })
  }, [uid])
  useEffect(() => { if (!cur || !uid) return; loadMsgs(cur.id); const iv = setInterval(() => loadMsgs(cur.id), 4000); return () => clearInterval(iv) }, [cur, uid, loadMsgs])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs.length])
  async function send() {
    if (!txt.trim() || !cur) return; setBusy(true); setErr('')
    const { error } = await sbc.rpc('dm_send', { p_thread: cur.id, p_body: txt }); setBusy(false)
    if (error) return setErr(error.message)
    setTxt(''); loadMsgs(cur.id); loadList()
  }
  if (cur) return <div>
    <div className="row" style={{ marginBottom: 8 }}><button className="btn o" onClick={() => { setCur(null); setMsgs([]); loadList() }}>→ الرسائل</button>
      <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><AvatarImg src={cur.avatar} size={36} emoji="👤" /><b>{cur.name}</b></span></div>
    <p className="mu" style={{ fontSize: 12 }}>للحفاظ على حقك: اتفق وادفع وسلّم داخل المنصة فقط. الإدارة قد تراجع المحادثة عند أي نزاع.</p>
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, minHeight: 240, maxHeight: '55vh', overflowY: 'auto' }}>
      {!msgs.length && <p className="mu">ابدأ المحادثة بأول رسالة.</p>}
      {msgs.map((m: any) => { const mine = m.sender_id === uid
        return <div key={m.id} style={{ maxWidth: '82%', marginInlineStart: mine ? 'auto' : 0, background: mine ? 'var(--p)' : 'rgba(255,255,255,.08)', color: mine ? '#fff' : 'inherit', borderRadius: 12, padding: '6px 10px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {m.body}<div style={{ fontSize: 10, opacity: 0.7 }}>{new Date(m.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}{mine && m.read_at ? ' ✓✓' : ''}</div></div> })}
      <div ref={end} /></div>
    <div className="row" style={{ marginTop: 8 }}><input style={{ flex: 1 }} value={txt} maxLength={1000} placeholder="اكتب رسالة..." onChange={e => setTxt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send() }} />
      <button className="btn" disabled={busy || !txt.trim()} onClick={send}>إرسال</button></div>
    {err && <p className="mu" role="status">{err}</p>}</div>
  return <div>{err && <div className="card"><p>{err}</p></div>}
    {!list.length && !err && <div className="card mu">لا توجد محادثات بعد. تبدأ المراسلة بعد تقديم المبدع على إحدى حملات المعلن، من زر «💬 راسل».</div>}
    {list.map((t: any) => <div key={t.id} className="card row" style={{ cursor: 'pointer' }} onClick={() => setCur(t)}>
      <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><AvatarImg src={t.avatar} size={44} emoji="👤" /><span><b>{t.name}</b><br /><span className="mu">{String(t.last_body || '').slice(0, 50)}</span></span></span>
      {Number(t.unread) > 0 && <span className="badge">{t.unread}</span>}</div>)}</div>
}
