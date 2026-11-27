import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DirectoryIcon, FeedIcon, MapIcon, MeIcon, NetworkIcon } from './icons'

export default function BottomNav() {
  const { user } = useAuth()

  const items = [
    { to: '/map', label: 'Map', Icon: MapIcon },
    { to: '/directory', label: 'Directory', Icon: DirectoryIcon },
    { to: '/network', label: 'Network', Icon: NetworkIcon },
    { to: '/feed', label: 'Community', Icon: FeedIcon },
    { to: `/alumni/${user?.id}`, label: 'Me', Icon: MeIcon },
  ]

  return (
    <nav className="fixed inset-x-0 bottom-0 z-[1100] border-t border-gray-200 bg-white md:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ to, label, Icon }) => (
          <li key={label}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
                  isActive ? 'text-navy' : 'text-gray-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`rounded-full px-4 py-0.5 ${isActive ? 'bg-gold/30' : ''}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}