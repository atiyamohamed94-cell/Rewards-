'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/client'
export default function SiteBanner() {
  const [b, setB] = useState<any>(null); const [hide, setHide] = useState(true)
  useEffect(() => { let on = true
    createClient().from('site_banner').select('enabled,text,link').eq('id', 1).maybeSingle().then(({ data }) => {
      if (!on || !data?.enabled || !data.text) return
      let closed = ''; try { closed = localStorage.getItem('banner_closed') || '' } catch {}
      setB(data); setHide(closed === data.text) })
    return () => { on = false } }, [])
  if (!b || hide) return null
  const l = String(b.link || ''); const ext = /^https?:\/\//i.test(l); const internal = l.startsWith('/')
  return <div className="card" role="note" style={{ marginTop: 16, display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', fontSize: 13, padding: '8px 12px' }}>
    <span><span className="mu">من المنصة · </span>{internal ? <Link href={l}>{b.text}</Link> : ext ? <a href={l} target="_blank" rel="noopener noreferrer nofollow">{b.text}</a> : b.text}</span>
    <button aria-label="إغلاق" className="btn o" style={{ padding: '2px 8px' }} onClick={() => { try { localStorage.setItem('banner_closed', b.text) } catch {} setHide(true) }}>✕</button></div>
}
