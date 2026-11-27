import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import Logo from './Logo'

const LINKS = [
  { to: '/map', label: 'Map' },
  { to: '/directory', label: 'Directory' },
  { to: '/network', label: 'My Network' },
  { to: '/chat', label: 'Messages' },
  { to: '/feed', label: 'Community' },
]

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const name = profile?.full_name || user?.email || ''

  async function handleSignOut() {
    setOpen(false)
    await signOut()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-[1100] border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Logo to="/map" />

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isActive ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-navy'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Avatar menu (desktop and mobile) */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 rounded-full p-1 hover:bg-gray-100"
            aria-label="Open account menu"
          >
            <Avatar name={name} size="sm" />
            <span className="hidden max-w-[140px] truncate text-sm font-semibold text-gray-700 md:block">
              {name}
            </span>
          </button>

          {open && (
            <>
              {/* invisible layer: click anywhere outside to close */}
              <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                <div className="border-b border-gray-100 px-4 py-2">
                  <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
                  <p className="truncate text-xs text-gray-500">{user?.email}</p>
                  {isAdmin && (
                    <span className="mt-1 inline-block rounded bg-gold px-2 py-0.5 text-[10px] font-bold uppercase text-navy">
                      Admin
                    </span>
                  )}
                </div>
                <Link
                  to={`/alumni/${user.id}`}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  My profile
                </Link>
                <Link
                  to="/profile/edit"
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Edit profile
                </Link>
                <Link
                  to="/chat"
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 md:hidden"
                >
                  💬 Messages
                </Link>
                <button
                  onClick={handleSignOut}
                  className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}