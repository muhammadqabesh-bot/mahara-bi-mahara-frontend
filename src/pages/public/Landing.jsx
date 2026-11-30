// Landing.jsx
import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">تبادل المهارات بالساعات</h1>
      <p className="mt-2">علّم شي بتتقنه، وتعلّم شي بدك ياه.</p>
      <Link to="/register" className="inline-block mt-4 underline">ابدأ الآن</Link>
    </div>
  )
}