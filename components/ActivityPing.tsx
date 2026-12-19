'use client'
import { useEffect } from 'react'
import { createClient } from '@/lib/client'
export default function ActivityPing() {
  useEffect(() => {
    const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' })
    let last = ''; try { last = localStorage.getItem('act_day') || '' } catch {}
    if (last === day) return
    createClient().rpc('touch_activity').then(({ error }) => { if (!error) { try { localStorage.setItem('act_day', day) } catch {} } })
  }, [])
  return null
}
