import Link from 'next/link'
export default function Page() {
  return (
    <div className="container py-16">
      <h1 className="h1">Hiit Squad Portal</h1>
      <p className="mt-3 opacity-80 max-w-prose">
        Mobile-friendly web portal for trainers and clients. Log workouts, assign programs,
        track body metrics, and build habits.
      </p>
      <div className="mt-6">
        <Link href="/login" className="btn">Sign in</Link>
      </div>
    </div>
  )
}
