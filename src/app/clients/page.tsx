'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'

type Client = { id: string; user_id: string; full_name: string | null }

export default function ClientsPage() {
  const [rows, setRows] = useState<Client[]>([])

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('clients_view')
        .select('*')
        .order('full_name', { ascending: true })
      setRows((data || []) as any)
    }
    load()
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="h1">Clients</h1>
        <Link href="/clients/new" className="btn">Add Client</Link>
      </div>

      <div className="grid gap-3">
        {rows.map(c => (
          <Link key={c.id} href={`/clients/${c.user_id}`} className="card hover:border-neutral-600">
            <div className="font-medium">{c.full_name || 'Unnamed Client'}</div>
            <div className="text-xs text-neutral-500 mt-1">ID: {c.user_id}</div>
          </Link>
        ))}
        {rows.length === 0 && (
          <div className="text-sm text-neutral-400">No clients yet.</div>
        )}
      </div>
    </div>
  )
}
