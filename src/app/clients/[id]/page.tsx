'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import MetricCard from '@/components/MetricCard'

type Profile = { id: string; full_name: string | null }
type Stat = { last_checkin?: string; habits_this_week?: number }

export default function ClientDetail({ params }: { params: { id: string } }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState<Stat>({})

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('profiles').select('id, full_name').eq('id', params.id).single()
      setProfile(data as any)

      const { data: agg } = await supabase.rpc('client_overview', { p_user_id: params.id })
      setStats((agg?.[0] || {}) as any)
    }
    load()
  }, [params.id])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="h1">{profile?.full_name || 'Client'}</h1>
          <div className="text-sm text-neutral-500">User ID: {profile?.id}</div>
        </div>
        <div className="flex gap-2">
          <Link href="#" className="btn">Assign Program</Link>
          <Link href="#" className="btn">Message</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard title="Last Check-in" value={stats.last_checkin || '—'} />
        <MetricCard title="Habits (7d)" value={stats.habits_this_week ?? 0} />
      </div>

      <div className="card">
        <div className="h2">Recent Body Metrics</div>
        <div className="text-sm text-neutral-400 mt-2">Add logs to see trends.</div>
      </div>
    </div>
  )
}
