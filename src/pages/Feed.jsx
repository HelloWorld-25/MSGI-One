import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/PostCard'
import Spinner from '../components/Spinner'

const EMPTY_FORM = { kind: 'announcement', title: '', body: '', event_date: '', event_location: '' }

function Composer({ onPosted }) {
  const { user } = useAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const title = form.title.trim()
    const body = form.body.trim()
    if (!title) return setError('Please add a title.')
    if (!body) return setError('Please write the message.')
    if (form.kind === 'event' && !form.event_date) return setError('Please choose the event date and time.')

    setSaving(true)
    const { error: insertError } = await supabase.from('posts').insert({
      author_id: user.id,
      kind: form.kind,
      title,
      body,
      event_date: form.kind === 'event' ? new Date(form.event_date).toISOString() : null,
      event_location: form.kind === 'event' ? form.event_location.trim() || null : null,
    })
    setSaving(false)

    if (insertError) {
      setError(insertError.message)
      return
    }
    setForm(EMPTY_FORM)
    onPosted()
  }

  return (
    <form onSubmit={handleSubmit} className="card mb-5 space-y-4 border-gold p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold text-navy">New post</h2>
        <span className="rounded bg-gold px-2 py-0.5 text-[10px] font-bold uppercase text-navy">
          Admin only
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
        {[
          { key: 'announcement', label: '📢 Announcement' },
          { key: 'event', label: '📅 Event' },
        ].map((k) => (
          <button
            key={k.key}
            type="button"
            onClick={() => setField('kind', k.key)}
            className={`rounded-lg px-2 py-2 text-sm font-semibold ${
              form.kind === k.key ? 'bg-white text-navy shadow-sm' : 'text-gray-600'
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      <input
        className="input"
        placeholder="Title"
        maxLength={150}
        value={form.title}
        onChange={(e) => setField('title', e.target.value)}
      />

      {form.kind === 'event' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Date and time</label>
            <input
              type="datetime-local"
              className="input"
              value={form.event_date}
              onChange={(e) => setField('event_date', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Location</label>
            <input
              className="input"
              placeholder="e.g. MSGI Campus or Google Meet"
              maxLength={150}
              value={form.event_location}
              onChange={(e) => setField('event_location', e.target.value)}
            />
          </div>
        </div>
      )}

      <textarea
        className="input min-h-[110px]"
        placeholder="Write your message..."
        maxLength={5000}
        value={form.body}
        onChange={(e) => setField('body', e.target.value)}
      />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <button type="submit" disabled={saving} className="btn-primary w-full">
        {saving ? 'Posting...' : 'Publish post'}
      </button>
    </form>
  )
}

export default function Feed() {
  const { isAdmin } = useAuth()

  const [posts, setPosts] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const { data, error: fetchError } = await supabase
        .from('posts')
        .select('*, author:profiles(full_name)')
        .order('created_at', { ascending: false })
        .limit(100)
      if (fetchError) setError(fetchError.message)
      else setPosts(data ?? [])
    } catch (err) {
      setError(err.message || 'Could not load the feed.')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleDelete(id) {
    if (!window.confirm('Delete this post for everyone?')) return
    setBusyId(id)
    setActionError('')
    const { error: deleteError } = await supabase.from('posts').delete().eq('id', id)
    if (deleteError) setActionError(deleteError.message)
    await load()
    setBusyId(null)
  }

  const shown = filter === 'all' ? posts : posts.filter((p) => p.kind === filter)
  const TABS = [
    { key: 'all', label: 'All' },
    { key: 'announcement', label: 'Announcements' },
    { key: 'event', label: 'Events' },
  ]

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold text-navy">Community</h1>
        <p className="text-sm text-gray-500">News and events from MSGI.</p>
      </div>

      {isAdmin && <Composer onPosted={load} />}

      <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setFilter(t.key)}
            className={`rounded-lg px-2 py-2 text-sm font-semibold transition ${
              filter === t.key ? 'bg-white text-navy shadow-sm' : 'text-gray-600 hover:text-navy'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {actionError && (
        <p className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{actionError}</p>
      )}

      {loading && <Spinner />}

      {error && (
        <div className="card mx-auto max-w-sm p-5 text-center">
          <p className="font-bold text-red-700">Could not load the feed</p>
          <p className="mt-1 text-sm text-gray-600">{error}</p>
          <button type="button" className="btn-primary mt-4" onClick={load}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-4">
          {shown.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="font-bold text-navy">Nothing here yet</p>
              <p className="mt-1 text-sm text-gray-500">
                {isAdmin
                  ? 'Publish the first post using the form above.'
                  : 'MSGI will post news and events here soon.'}
              </p>
            </div>
          ) : (
            shown.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                canDelete={isAdmin}
                busy={busyId === p.id}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}