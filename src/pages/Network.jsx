import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import Spinner from '../components/Spinner'

function PersonRow({ person, children }) {
  const job =
    person.job_role && person.company
      ? `${person.job_role} at ${person.company}`
      : person.job_role || person.company || ''

  return (
    <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <Link to={`/alumni/${person.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={person.full_name} size="md" />
        <div className="min-w-0">
          <p className="truncate font-extrabold text-navy">{person.full_name || 'MSGIan'}</p>
          {job && <p className="truncate text-sm text-gray-600">{job}</p>}
          <p className="truncate text-xs text-gray-500">
            {[person.batch_year ? `Batch of ${person.batch_year}` : '', person.city]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </Link>
      <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
    </div>
  )
}

function Empty({ title, text, showDirectoryLink }) {
  return (
    <div className="card p-8 text-center">
      <p className="font-bold text-navy">{title}</p>
      <p className="mt-1 text-sm text-gray-500">{text}</p>
      {showDirectoryLink && (
        <Link to="/directory" className="btn-gold mt-4">
          Browse the directory
        </Link>
      )}
    </div>
  )
}

export default function Network() {
  const { user } = useAuth()
  const me = user.id

  const [rows, setRows] = useState([])
  const [people, setPeople] = useState({}) // id -> profile
  const [tab, setTab] = useState('connections')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const firstLoad = useRef(true)

  const load = useCallback(async () => {
    setError('')
    try {
      // Row Level Security already limits this to MY connections
      const { data: conns, error: connError } = await supabase
        .from('connections')
        .select('id, requester_id, receiver_id, status, created_at')
        .order('created_at', { ascending: false })
      if (connError) throw connError

      const otherIds = [
        ...new Set(conns.map((c) => (c.requester_id === me ? c.receiver_id : c.requester_id))),
      ]

      let map = {}
      if (otherIds.length > 0) {
        const { data: profs, error: profError } = await supabase
          .from('profiles')
          .select('id, full_name, batch_year, company, job_role, city')
          .in('id', otherIds)
        if (profError) throw profError
        map = Object.fromEntries(profs.map((p) => [p.id, p]))
      }

      setRows(conns)
      setPeople(map)

      // First time only: if someone is waiting for my answer, show that tab
      if (firstLoad.current) {
        firstLoad.current = false
        if (conns.some((c) => c.status === 'pending' && c.receiver_id === me)) setTab('received')
      }
    } catch (err) {
      setError(err.message || 'Could not load your network.')
    }
    setLoading(false)
  }, [me])

  useEffect(() => {
    load()
  }, [load])

  async function act(id, action) {
    setBusyId(id)
    setActionError('')
    const { error: err } = await action()
    if (err) setActionError(err.message)
    await load()
    setBusyId(null)
  }

  const accept = (id) =>
    act(id, () => supabase.from('connections').update({ status: 'accepted' }).eq('id', id))
  const decline = (id) =>
    act(id, () => supabase.from('connections').update({ status: 'declined' }).eq('id', id))
  const cancel = (id) => act(id, () => supabase.from('connections').delete().eq('id', id))
  const remove = (id) => {
    if (window.confirm('Remove this connection?')) cancel(id)
  }

  const otherOf = (c) => people[c.requester_id === me ? c.receiver_id : c.requester_id]

  const accepted = rows.filter((c) => c.status === 'accepted' && otherOf(c))
  const received = rows.filter((c) => c.status === 'pending' && c.receiver_id === me && otherOf(c))
  const sent = rows.filter((c) => c.status === 'pending' && c.requester_id === me && otherOf(c))

  const TABS = [
    { key: 'connections', label: 'Connections', count: accepted.length },
    { key: 'received', label: 'Requests', count: received.length, highlight: true },
    { key: 'sent', label: 'Sent', count: sent.length },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold text-navy">My Network</h1>
        <p className="text-sm text-gray-500">Your connections and pending requests.</p>
      </div>

      {/* Tabs */}
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold transition ${
              tab === t.key ? 'bg-white text-navy shadow-sm' : 'text-gray-600 hover:text-navy'
            }`}
          >
            {t.label}
            <span
              className={`rounded-full px-1.5 text-xs font-bold ${
                t.highlight && t.count > 0 ? 'bg-gold text-navy' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {actionError && (
        <p className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{actionError}</p>
      )}

      {loading && <Spinner />}

      {error && (
        <div className="card mx-auto max-w-sm p-5 text-center">
          <p className="font-bold text-red-700">Could not load your network</p>
          <p className="mt-1 text-sm text-gray-600">{error}</p>
          <button type="button" className="btn-primary mt-4" onClick={load}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {tab === 'connections' &&
            (accepted.length === 0 ? (
              <Empty
                title="No connections yet"
                text="Find fellow MSGIans and send your first request."
                showDirectoryLink
              />
            ) : (
              accepted.map((c) => (
                <PersonRow key={c.id} person={otherOf(c)}>
                  <Link to={`/alumni/${otherOf(c).id}`} className="btn-outline">
                    View
                  </Link>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => remove(c.id)}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </PersonRow>
              ))
            ))}

          {tab === 'received' &&
            (received.length === 0 ? (
              <Empty title="No pending requests" text="When someone wants to connect, it shows up here." />
            ) : (
              received.map((c) => (
                <PersonRow key={c.id} person={otherOf(c)}>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => accept(c.id)}
                    className="btn-gold"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => decline(c.id)}
                    className="btn-outline"
                  >
                    Decline
                  </button>
                </PersonRow>
              ))
            ))}

          {tab === 'sent' &&
            (sent.length === 0 ? (
              <Empty
                title="No sent requests"
                text="Requests you send will wait here until they are accepted."
                showDirectoryLink
              />
            ) : (
              sent.map((c) => (
                <PersonRow key={c.id} person={otherOf(c)}>
                  <span className="inline-flex items-center rounded-lg bg-gray-100 px-3 py-2.5 text-sm font-semibold text-gray-600">
                    ⏳ Pending
                  </span>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => cancel(c.id)}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                </PersonRow>
              ))
            ))}
        </div>
      )}
    </div>
  )
}