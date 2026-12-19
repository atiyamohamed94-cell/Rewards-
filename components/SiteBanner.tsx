'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/client'
export default function SiteBanner() {
  const [b, setB] = useState<any>(null); const [hide, setHide] = useState(true)
  useEffect(() => { let on = true
    createClient().from('site_banner').select('enabled,text,link,image_url').eq('id', 1).maybeSingle().then(({ data }) => {
      if (!on || !data?.enabled || !(data.text || data.image_url)) return
      let closed = ''; try { closed = localStorage.getItem('banner_closed') || '' } catch {}
      setB(data); setHide(closed === (data.text || '') + (data.image_url || '')) })
    return () => { on = false } }, [])
  if (!b || hide) return null
  const l = String(b.link || ''); const ext = /^https?:\/\//i.test(l); const internal = l.startsWith('/')
  const wrap = (n: any) => internal ? <Link href={l} style={{ display: 'block', color: 'inherit' }}>{n}</Link> : ext ? <a href={l} target="_blank" rel="noopener noreferrer nofollow" style={{ display: 'block', color: 'inherit' }}>{n}</a> : n
  return <div className="card" role="note" style={{ marginTop: 16, padding: 8, position: 'relative', fontSize: 13 }}>
    {wrap(<>{b.image_url && <img src={b.image_url} alt="" style={{ width: '100%', maxHeight: 110, objectFit: 'cover', borderRadius: 8, display: 'block' }} />}
      {b.text && <div style={{ padding: '6px 4px 0' }}><span className="mu">من المنصة · </span>{b.text}</div>}</>)}
    <button aria-label="إغلاق" className="btn o" style={{ padding: '0 8px', position: 'absolute', top: 6, insetInlineEnd: 6, background: 'rgba(0,0,0,.55)' }}
      onClick={() => { try { localStorage.setItem('banner_closed', (b.text || '') + (b.image_url || '')) } catch {} setHide(true) }}>✕</button></div>
}
