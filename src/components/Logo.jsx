import { Link } from 'react-router-dom'

export default function Logo({ to = '/', light = false, showTagline = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-sm font-extrabold text-navy">
        M1
      </span>
      <span className="leading-tight">
        <span className={`block text-lg font-extrabold ${light ? 'text-white' : 'text-navy'}`}>
          MSGI <span className="text-gold">One</span>
        </span>
        {showTagline && (
          <span className={`block text-[11px] ${light ? 'text-white/70' : 'text-gray-500'}`}>
            Bringing every MSGIan together
          </span>
        )}
      </span>
    </Link>
  )
}