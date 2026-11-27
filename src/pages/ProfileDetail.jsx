import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import ConnectButton from '../components/ConnectButton'
import Spinner from '../components/Spinner'

// Only allow real https linkedin.com links
function safeLinkedIn(url) {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.protocol === 'https:' && u.hostname.endsWith('linkedin.com')) return u.toString()
  } catch {
    // not a valid URL
  }
  return null
}

function InfoRow({ icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 text-lg" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
        <p className="break-words text-sm font-semibold text-gray-900">{children}</p>
      </div>
    </div>
  )
}

export default function ProfileDetail() {
  const { id } = useParams()
  const { user } = useAuth()

  const [person, setPerson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const isMe = user?.id === id

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      setNotFound(false)
      setPerson(null)
      try {
        const { data, error: fetchError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', id)
          .maybeSingle()

        if (cancelled) return
        if (fetchError) {
          // A badly typed id in the URL gives a "uuid" syntax error: treat it as not found
          if (/uuid/i.test(fetchError.message)) setNotFound(true)
          else setError(fetchError.message)
        } else if (!data) {
          setNotFound(true)
        } else {
          setPerson(data)
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load this profile.')
      }
      if (!cancelled) setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  if (loading) return <Spinner className="py-24" />

  if (error) {
    return (
      <div className="mx-auto max-w-sm px-4 py-16">
        <div className="card p-5 text-center">
          <p className="font-bold text-red-700">Could not load this profile</p>
          <p className="mt-1 text-sm text-gray-600">{error}</p>
          <button
            type="button"
            className="btn-primary mt-4"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (notFound || !person) {
    return (
      <div className="mx-auto max-w-sm px-4 py-16">
        <div className="card p-6 text-center">
          <p className="text-lg font-extrabold text-navy">Profile not found</p>
          <p className="mt-1 text-sm text-gray-600">
            This MSGIan may have left, or the link is wrong.
          </p>
          <Link to="/directory" className="btn-gold mt-4">
            Back to the directory
          </Link>
        </div>
      </div>
    )
  }

  const job =
    person.job_role && person.company
      ? `${person.job_role} at ${person.company}`
      : person.job_role || person.company || ''
  const linkedin = safeLinkedIn(person.linkedin_url)
  const skills = person.skills ?? []
  const profileIncomplete = !person.batch_year || !person.city

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Link to="/directory" className="mb-4 inline-block text-sm font-semibold text-navy hover:underline">
        ← Back to directory
      </Link>

      {/* Header card */}
      <div className="card overflow-hidden">
        <div className="h-24 bg-navy sm:h-28">
          <div className="h-full w-full bg-gradient-to-r from-navy via-navy-light to-navy" />
        </div>

        <div className="px-5 pb-5">
          <div className="-mt-12 flex items-end justify-between">
            <Avatar
              name={person.full_name}
              size="xl"
              className="border-4 border-white shadow-md"
            />
          </div>

          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-navy">{person.full_name || 'MSGIan'}</h1>
              {isMe && (
                <span className="rounded bg-navy px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  You
                </span>
              )}
              {person.is_admin && (
                <span className="rounded bg-gold px-2 py-0.5 text-[10px] font-bold uppercase text-navy">
                  MSGI Admin
                </span>
              )}
              {person.open_to_mentor && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  🎓 Open to mentor
                </span>
              )}
            </div>
            {job && <p className="mt-1 text-gray-700">{job}</p>}
            {person.city && (
              <p className="mt-1 text-sm text-gray-500">
                📍 {person.city}
                {person.country ? `, ${person.country}` : ''}
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {isMe ? (
              <Link to="/profile/edit" className="btn-primary">
                ✏️ Edit profile
              </Link>
            ) : (
              <ConnectButton key={person.id} personId={person.id} />
            )}

            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                in LinkedIn ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {isMe && profileIncomplete && (
        <div className="mt-4 rounded-xl bg-gold/20 px-4 py-3 text-sm text-navy">
          Your profile is missing some details (batch or city).{' '}
          <Link to="/profile/edit" className="font-bold underline">
            Complete it now
          </Link>{' '}
          so others can find you on the map.
        </div>
      )}

      {/* About */}
      <div className="card mt-4 divide-y divide-gray-100 px-5 py-2">
        <InfoRow icon="🎓" label="Batch">
          {person.batch_year ? `Class of ${person.batch_year}` : 'Not added yet'}
        </InfoRow>
        <InfoRow icon="🏛️" label="Department">
          {person.department || 'Not added yet'}
        </InfoRow>
        <InfoRow icon="💼" label="Works at">
          {job || 'Not added yet'}
        </InfoRow>
        <InfoRow icon="🌍" label="Lives in">
          {person.city ? `${person.city}, ${person.country}` : 'Not added yet'}
        </InfoRow>
      </div>

      {/* Skills */}
      <div className="card mt-4 p-5">
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-navy">Skills</h2>
        {skills.length === 0 ? (
          <p className="text-sm text-gray-500">No skills added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span
                key={s}
                className="rounded-full bg-navy/10 px-3 py-1 text-sm font-semibold text-navy"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-gray-400">
        MSGIan since {new Date(person.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
      </p>
    </div>
  )
}