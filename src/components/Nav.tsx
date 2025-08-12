'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
const links = [{ href: '/dashboard', label: 'Dashboard' }, { href: '/clients', label: 'Clients' }]
export default function Nav() {
  const pathname = usePathname()
  return (
    <nav className="sticky top-0 z-20 bg-neutral-950/80 backdrop-blur border-b border-neutral-800">
      <div className="container flex items-center gap-6 h-14">
        <Link href="/dashboard" className="font-bold tracking-wide">Hiit Squad</Link>
        <div className="flex items-center gap-4 text-sm">
          {links.map(l => (
            <Link key={l.href} href={l.href}
              className={'hover:opacity-100 ' + (pathname?.startsWith(l.href) ? 'opacity-100' : 'opacity-60')}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
