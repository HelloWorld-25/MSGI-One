import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function ConnectButton({ personId }) {
  const { user } = useAuth()
  const me = user.id

  const [conn, setConn] = useState(null) // the connection row, or null
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Find the connection between me and this person (either direction)
  const load = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from('connections')
      .select('id, requester_id, receiver_id, status')
      .or(
        `and(requester_id.eq.${me},receiver_id.eq.${personId}),and(requester_id.eq.${personId},receiver_id.eq.${me})`
      )
      .maybeSingle()

    if (fetchError) setError(fetchError.message)
    else setConn(data)
    setLoading(false)
  }, [me, personId])

  useEffect(() => {
    load()
  }, [load])

  // Runs an action, then refreshes the state
  async function run(action) {
    setBusy(true)
    setError('')
    const { error: actionError } = await action()
    // 23505 = the request already exists (e.g. double click): just refresh
    if (actionError && actionError.code !== '23505') setError(actionError.message)
    await load()
    setBusy(false)
  }

  const send = () =>
    run(() => supabase.from('connections').insert({ requester_id: me, receiver_id: personId }))
  const cancelOrRemove = () => run(() => supabase.from('connections').delete().eq('id', conn.id))
  const setStatus = (status) =>
    run(() => supabase.from('connections').update({ status }).eq('id', conn.id))

  function remove() {
    if (window.confirm('Remove this connection?')) cancelOrRemove()
  }

  if (loading) {
    return (
      <span className="inline-flex rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-400">
        Loading...
      </span>
    )
  }

  let content

  if (!conn) {
    content = (
      <button type="button" onClick={send} disabled={busy} className="btn-gold">
        🤝 Connect
      </button>
    )
  } else if (conn.status === 'accepted') {
    content = (
      <>
        <span className="inline-flex items-center rounded-lg bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700">
          ✓ Connected
        </span>
        <Link to={`/chat/${personId}`} className="btn-gold">
          💬 Message
        </Link>
        <button type="button" onClick={remove} disabled={busy} className="btn-outline">
          Remove
        </button>
      </>
    )
  } else if (conn.status === 'pending' && conn.requester_id === me) {
    content = (
      <>
        <span className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-600">
          ⏳ Request sent
        </span>
        <button type="button" onClick={cancelOrRemove} disabled={busy} className="btn-outline">
          Cancel
        </button>
      </>
    )
  } else if (conn.status === 'pending') {
    // They sent it to me
    content = (
      <>
        <button type="button" onClick={() => setStatus('accepted')} disabled={busy} className="btn-gold">
          ✓ Accept request
        </button>
        <button type="button" onClick={() => setStatus('declined')} disabled={busy} className="btn-outline">
          Decline
        </button>
      </>
    )
  } else if (conn.requester_id === me) {
    // Declined, and I was the sender: stay neutral
    content = (
      <span className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-600">
        ⏳ Request sent
      </span>
    )
  } else {
    // Declined, and I was the receiver: allow changing my mind
    content = (
      <>
        <span className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-600">
          You declined this request
        </span>
        <button type="button" onClick={() => setStatus('accepted')} disabled={busy} className="btn-outline">
          Accept instead
        </button>
      </>
    )
  }

  return (
    <>
      {content}
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </>
  )
}