import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import Spinner from '../components/Spinner'

function formatTime(value) {
  return new Date(value).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

function formatDay(value) {
  const d = new Date(value)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Chat() {
  const { id: activeId } = useParams()
  const { user } = useAuth()
  const me = user.id

  const [partners, setPartners] = useState([]) // accepted connections as profiles
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [realtimeOk, setRealtimeOk] = useState(false)

  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const bottomRef = useRef(null)

  // Add messages without duplicates, always in order
  const addMessages = useCallback((incoming) => {
    setMessages((prev) => {
      const map = new Map(prev.map((m) => [m.id, m]))
      for (const m of incoming) map.set(m.id, m)
      return [...map.values()].sort((a, b) => a.id - b.id)
    })
  }, [])

  const loadMessages = useCallback(async () => {
    const { data, error: msgError } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500)
    if (msgError) throw msgError
    addMessages(data ?? [])
  }, [addMessages])

  // 1. Load connections, their profiles, and recent messages
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const { data: conns, error: connError } = await supabase
          .from('connections')
          .select('requester_id, receiver_id')
          .eq('status', 'accepted')
        if (connError) throw connError

        const ids = conns.map((c) => (c.requester_id === me ? c.receiver_id : c.requester_id))

        if (ids.length > 0) {
          const { data: profs, error: profError } = await supabase
            .from('profiles')
            .select('id, full_name, company, job_role')
            .in('id', ids)
          if (profError) throw profError
          if (!cancelled) setPartners(profs ?? [])
          await loadMessages()
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load your chats.')
      }
      if (!cancelled) setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [me, loadMessages])

  // 2. Live updates: new messages sent TO me arrive instantly
  useEffect(() => {
    const channel = supabase
      .channel(`inbox-${me}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${me}` },
        (payload) => addMessages([payload.new])
      )
      .subscribe((status) => setRealtimeOk(status === 'SUBSCRIBED'))

    return () => {
      supabase.removeChannel(channel)
    }
  }, [me, addMessages])

  // 3. Fallback: if Realtime is not connected, check every 10 seconds
  useEffect(() => {
    if (realtimeOk) return
    const timer = setInterval(() => {
      loadMessages().catch(() => {})
    }, 10000)
    return () => clearInterval(timer)
  }, [realtimeOk, loadMessages])

  // Conversation list: most recent chat first
  const conversations = useMemo(() => {
    const lastByPartner = new Map()
    for (const m of messages) {
      const other = m.sender_id === me ? m.receiver_id : m.sender_id
      lastByPartner.set(other, m) // messages are sorted, so the last one wins
    }
    return partners
      .map((p) => ({ person: p, last: lastByPartner.get(p.id) ?? null }))
      .sort((a, b) => {
        if (a.last && b.last) return b.last.id - a.last.id
        if (a.last) return -1
        if (b.last) return 1
        return (a.person.full_name || '').localeCompare(b.person.full_name || '')
      })
  }, [partners, messages, me])

  const activePerson = partners.find((p) => p.id === activeId) ?? null
  const thread = useMemo(
    () =>
      activeId
        ? messages.filter(
            (m) =>
              (m.sender_id === me && m.receiver_id === activeId) ||
              (m.sender_id === activeId && m.receiver_id === me)
          )
        : [],
    [messages, activeId, me]
  )

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [thread.length, activeId])

  async function handleSend(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body || sending) return

    setSending(true)
    setSendError('')
    const { data, error: insertError } = await supabase
      .from('messages')
      .insert({ sender_id: me, receiver_id: activeId, body })
      .select()
      .single()
    setSending(false)

    if (insertError) {
      setSendError(insertError.message)
      return
    }
    setText('')
    addMessages([data])
  }

  function handleKeyDown(e) {
    // Enter sends, Shift+Enter makes a new line
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend(e)
    }
  }

  if (loading) return <Spinner className="py-24" />

  if (error) {
    return (
      <div className="mx-auto max-w-sm px-4 py-16">
        <div className="card p-5 text-center">
          <p className="font-bold text-red-700">Could not load your chats</p>
          <p className="mt-1 text-sm text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  const showList = !activeId // on phones: list OR thread

  return (
    <div className="mx-auto h-[calc(100dvh_-_8.6rem)] max-w-5xl md:h-[calc(100dvh_-_3.6rem)] md:p-4">
      <div className="flex h-full overflow-hidden bg-white md:rounded-xl md:border md:border-gray-200 md:shadow-sm">
        {/* ===== Conversation list ===== */}
        <aside
          className={`${showList ? 'flex' : 'hidden'} w-full flex-col border-gray-200 md:flex md:w-80 md:shrink-0 md:border-r`}
        >
          <div className="border-b border-gray-200 px-4 py-3">
            <h1 className="text-lg font-extrabold text-navy">Messages</h1>
            <p className="text-xs text-gray-500">Chat with your connections</p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-6 text-center">
                <p className="font-bold text-navy">No connections yet</p>
                <p className="mt-1 text-sm text-gray-500">
                  Once someone accepts your request, you can chat here.
                </p>
                <Link to="/directory" className="btn-gold mt-4">
                  Browse the directory
                </Link>
              </div>
            ) : (
              conversations.map(({ person, last }) => (
                <Link
                  key={person.id}
                  to={`/chat/${person.id}`}
                  className={`flex items-center gap-3 border-b border-gray-100 px-4 py-3 hover:bg-gray-50 ${
                    person.id === activeId ? 'bg-navy/5' : ''
                  }`}
                >
                  <Avatar name={person.full_name} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-extrabold text-navy">
                        {person.full_name || 'MSGIan'}
                      </p>
                      {last && (
                        <span className="shrink-0 text-[11px] text-gray-400">
                          {formatTime(last.created_at)}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-gray-500">
                      {last
                        ? `${last.sender_id === me ? 'You: ' : ''}${last.body}`
                        : person.company || 'Say hello 👋'}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </aside>

        {/* ===== Conversation ===== */}
        <section className={`${showList ? 'hidden' : 'flex'} min-w-0 flex-1 flex-col md:flex`}>
          {!activeId ? (
            <div className="hidden flex-1 items-center justify-center p-6 text-center md:flex">
              <div>
                <p className="text-4xl">💬</p>
                <p className="mt-2 font-bold text-navy">Pick a conversation</p>
                <p className="text-sm text-gray-500">Choose a connection on the left to start chatting.</p>
              </div>
            </div>
          ) : !activePerson ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center">
              <div>
                <p className="font-bold text-navy">You can only message accepted connections</p>
                <p className="mt-1 text-sm text-gray-500">
                  Send a request first. Once it is accepted, you can chat.
                </p>
                <Link to={`/alumni/${activeId}`} className="btn-gold mt-4">
                  View profile
                </Link>
                <div className="mt-3">
                  <Link to="/chat" className="text-sm font-semibold text-navy hover:underline md:hidden">
                    ← Back to messages
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 border-b border-gray-200 px-3 py-3">
                <Link to="/chat" className="px-2 text-xl text-navy md:hidden" aria-label="Back to messages">
                  ←
                </Link>
                <Link to={`/alumni/${activePerson.id}`} className="flex min-w-0 items-center gap-3">
                  <Avatar name={activePerson.full_name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-navy">
                      {activePerson.full_name || 'MSGIan'}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {[activePerson.job_role, activePerson.company].filter(Boolean).join(' at ') ||
                        'MSGIan'}
                    </p>
                  </div>
                </Link>
                <span
                  className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    realtimeOk ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}
                  title={realtimeOk ? 'Live connection' : 'Checking for new messages every 10 seconds'}
                >
                  {realtimeOk ? '● Live' : '○ Syncing'}
                </span>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-1 overflow-y-auto bg-gray-50 px-3 py-4">
                {thread.length === 0 && (
                  <p className="py-10 text-center text-sm text-gray-500">
                    No messages yet. Say hello to {activePerson.full_name?.split(' ')[0] || 'them'}! 👋
                  </p>
                )}

                {thread.map((m, i) => {
                  const mine = m.sender_id === me
                  const showDay = i === 0 || formatDay(thread[i - 1].created_at) !== formatDay(m.created_at)
                  return (
                    <div key={m.id}>
                      {showDay && (
                        <p className="my-3 text-center text-[11px] font-semibold text-gray-400">
                          {formatDay(m.created_at)}
                        </p>
                      )}
                      <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                            mine
                              ? 'rounded-br-sm bg-navy text-white'
                              : 'rounded-bl-sm border border-gray-200 bg-white text-gray-800'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{m.body}</p>
                          <p className={`mt-0.5 text-right text-[10px] ${mine ? 'text-white/60' : 'text-gray-400'}`}>
                            {formatTime(m.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="border-t border-gray-200 bg-white p-3">
                {sendError && <p className="mb-2 text-sm text-red-600">{sendError}</p>}
                <div className="flex items-end gap-2">
                  <textarea
                    rows={1}
                    className="input max-h-32 resize-none"
                    placeholder="Type a message..."
                    maxLength={2000}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <button type="submit" disabled={sending || !text.trim()} className="btn-gold shrink-0">
                    Send
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}