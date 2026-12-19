'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/client'
const sbc = createClient()
export default function FeatureBtn({ id, on }: { id: string; on: boolean }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  async function go() {
    setBusy(true); setMsg('')
    const { error } = await sbc.from('featured_campaign').upsert({ id: 1, campaign_id: on ? null : id, set_at: new Date().toISOString() }, { onConflict: 'id' })
    if (!error) await sbc.from('admin_logs').insert({ action: on ? 'unfeature_campaign' : 'feature_campaign', target_type: 'campaigns', target_id: id })
    setBusy(false); if (error) setMsg(error.message); else r.refresh()
  }
  return <span><button className="btn o" disabled={busy} onClick={go}>{on ? '📌 إلغاء حملة اليوم' : '📌 اجعلها حملة اليوم'}</button>{msg && <span className="mu"> {msg}</span>}</span>
}
