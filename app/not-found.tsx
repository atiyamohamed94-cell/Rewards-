import Link from 'next/link'
export default function NotFound() {
  return <div className="wrap" style={{ maxWidth: 480, textAlign: 'center', paddingTop: 60 }}><div className="card">
    <h2>الصفحة غير موجودة</h2><p className="mu">الرابط غلط أو الصفحة اتنقلت.</p><Link className="btn" href="/">الرئيسية</Link></div></div>
}
