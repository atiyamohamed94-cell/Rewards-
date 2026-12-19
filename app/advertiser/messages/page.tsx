import Messages from '@/components/Messages'
export default async function P({ searchParams }: any) {
  const sp = await searchParams; const to = typeof sp?.to === 'string' && /^[0-9a-f-]{36}$/i.test(sp.to) ? sp.to : undefined
  return <><h2>الرسائل</h2><Messages to={to} /></>
}
