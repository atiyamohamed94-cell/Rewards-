'use client'
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="wrap" style={{ maxWidth: 480, textAlign: 'center', paddingTop: 60 }}><div className="card">
    <h2>حصلت مشكلة غير متوقعة</h2><p className="mu">جرّب مرة تانية، ولو استمرت ابعتلنا رقم المرجع.</p>
    {error.digest && <p className="mu" dir="ltr">ref: {error.digest}</p>}
    <button className="btn" onClick={() => reset()}>إعادة المحاولة</button> <a className="btn o" href="/">الرئيسية</a></div></div>
}
