'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import MetricCard from '@/components/MetricCard'
import Link from 'next/link'

type Profile = { id: string; role: 'trainer' | 'client'; full_name: string | null }

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState<any>({})

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (!error) setProfile(data as any)

      if (data?.role === 'trainer') {
        const { count: clientsCount } = await supabase.from('clients').select('*', { count: 'exact', head: true }).eq('trainer_id', user.id)
        setStats({ clients: clientsCount ?? 0 })
      } else {
        const { count: habitCount } = await supabase.from('habit_logs').select('*', { count: 'exact', head: true }).eq('user_id', user.id)
        setStats({ habitsLogged: habitCount ?? 0 })
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="h1">Dashboard</h1>
        <p className="text-sm text-neutral-400 mt-1">
          {profile?.role === 'trainer' ? 'Trainer' : 'Client'} overview
        </p>
      </div>

      {profile?.role === 'trainer' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricCard title="Active Clients" value={stats.clients ?? 0} />
          <div className="card">
            <div className="h2">Quick Actions</div>
            <div className="mt-3 flex gap-2">
              <Link href="/clients" className="btn">View Clients</Link>
              <Link href="/clients/new" className="btn">Add Client</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricCard title="Habits Logged" value={stats.habitsLogged ?? 0} />
          <div className="card">
            <div className="h2">Today</div>
            <div className="mt-2 text-sm opacity-80">Open your program and log your sets and habits.</div>
            <div className="mt-3 flex gap-2">
              <Link href="/program" className="btn">My Program</Link>
              <Link href="/habits" className="btn">My Habits</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
