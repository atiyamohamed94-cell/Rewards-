'use client'
import { useState } from 'react'
import { createClient } from '@/lib/client'
const M: any = { instapay: 'InstaPay', ewallet: 'محفظة إلكترونية' }
export default function PayoutCard({ id, amount, method, at }: { id: string; amount: number; method: string; at?: string }) {
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  async function make() {
    setBusy(true); setMsg('')
    try {
      let code = ''; try { const { data } = await createClient().rpc('my_referral_code'); if (typeof data === 'string') code = data } catch {}
      let token = ''; try { const { data: tk } = await createClient().rpc('create_payout_share', { p_withdrawal: id }); if (typeof tk === 'string') token = tk } catch {}
      const link = token ? `${location.origin}/p/${token}${code ? `?ref=${code}` : ''}` : `${location.origin}/register${code ? `?ref=${code}` : ''}`
      await document.fonts.ready
      const font = getComputedStyle(document.body).fontFamily || 'sans-serif'
      const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#12101f'); g.addColorStop(0.55, '#3b1b6e'); g.addColorStop(1, '#c026a3'); x.fillStyle = g; x.fillRect(0, 0, W, H)
      x.textAlign = 'center'; x.direction = 'rtl'; x.fillStyle = '#ffffff'
      x.font = `700 64px ${font}`; x.fillText('Content Hub', W / 2, 200)
      x.font = `600 56px ${font}`; x.fillText('💸 تم تحويل أرباحي', W / 2, 520)
      x.font = `800 150px ${font}`; x.fillText(`${Number(amount).toLocaleString('ar-EG')} ج.م`, W / 2, 720)
      x.font = `500 46px ${font}`; x.fillStyle = '#e9d5ff'; x.fillText(`عبر ${M[method] || method}`, W / 2, 820)
      if (at) x.fillText(new Date(at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }), W / 2, 890)
      x.fillStyle = '#ffffff'; x.font = `600 48px ${font}`; x.fillText(token ? '✓ إثبات موثّق: افتح الرابط للتحقق' : 'اكسب من صناعة المحتوى على المنصة', W / 2, 1090)
      x.direction = 'ltr'; x.font = `500 38px ${font}`; x.fillStyle = '#e9d5ff'; x.fillText(link.replace(/^https?:\/\//, ''), W / 2, 1180)
      const blob: Blob = await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('x')), 'image/png'))
      const file = new File([blob], 'payout.png', { type: 'image/png' })
      const nav: any = navigator
      if (nav.canShare?.({ files: [file] })) { try { await nav.share({ files: [file], text: 'إثبات تحويل موثّق من Content Hub: ' + link }); return } catch (e: any) { if (e?.name === 'AbortError') return } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'payout.png'; a.click(); setMsg('تم تنزيل الصورة')
    } catch { setMsg('تعذّر إنشاء الصورة') } finally { setBusy(false) }
  }
  return <div style={{ marginTop: 8 }}><button className="btn o" disabled={busy} onClick={make}>📸 شارك إنجازك</button>{msg && <span className="mu"> {msg}</span>}</div>
}
