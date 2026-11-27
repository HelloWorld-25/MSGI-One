import { Link } from 'react-router-dom'
import Avatar from './Avatar'

export default function ProfileCard({ p, isMe = false }) {
  const job =
    p.job_role && p.company ? `${p.job_role} at ${p.company}` : p.job_role || p.company || ''
  const skills = p.skills ?? []
  const shownSkills = skills.slice(0, 3)
  const extra = skills.length - shownSkills.length

  return (
    <Link
      to={`/alumni/${p.id}`}
      className="card block p-4 transition hover:-translate-y-0.5 hover:border-navy/40 hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <Avatar name={p.full_name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="truncate text-base font-extrabold text-navy">
              {p.full_name || 'MSGIan'}
            </h3>
            {isMe && (
              <span className="rounded bg-navy px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                You
              </span>
            )}
            {p.open_to_mentor && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                🎓 Mentor
              </span>
            )}
          </div>
          {job && <p className="truncate text-sm text-gray-600">{job}</p>}
        </div>
      </div>

      <div className="mt-3 space-y-1 text-xs text-gray-600">
        {p.city && (
          <p className="truncate">
            📍 {p.city}
            {p.country ? `, ${p.country}` : ''}
          </p>
        )}
        {(p.batch_year || p.department) && (
          <p className="truncate">
            🎓 {[p.batch_year ? `Batch of ${p.batch_year}` : '', p.department]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
      </div>

      {shownSkills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {shownSkills.map((s) => (
            <span
              key={s}
              className="rounded-full bg-navy/10 px-2.5 py-0.5 text-[11px] font-semibold text-navy"
            >
              {s}
            </span>
          ))}
          {extra > 0 && (
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-600">
              +{extra}
            </span>
          )}
        </div>
      )}
    </Link>
  )
}