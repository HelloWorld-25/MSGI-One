import { Link } from 'react-router-dom'

function formatDate(value, withTime = false) {
  const options = withTime
    ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' }
  return new Date(value).toLocaleString('en-IN', options)
}

export default function PostCard({ post, canDelete, busy, onDelete }) {
  const isEvent = post.kind === 'event'
  const upcoming = isEvent && post.event_date && new Date(post.event_date) > new Date()
  const author = post.author?.full_name || 'MSGI Admin'

  return (
    <article className="card overflow-hidden">
      <div className={`h-1.5 ${isEvent ? 'bg-gold' : 'bg-navy'}`} />
      <div className="p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              isEvent ? 'bg-gold/30 text-navy' : 'bg-navy/10 text-navy'
            }`}
          >
            {isEvent ? '📅 Event' : '📢 Announcement'}
          </span>
          {isEvent && post.event_date && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                upcoming ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {upcoming ? 'Upcoming' : 'Past'}
            </span>
          )}
        </div>

        <h2 className="text-lg font-extrabold text-navy">{post.title}</h2>

        {isEvent && (post.event_date || post.event_location) && (
          <div className="mt-2 space-y-1 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
            {post.event_date && <p>🕒 {formatDate(post.event_date, true)}</p>}
            {post.event_location && <p>📍 {post.event_location}</p>}
          </div>
        )}

        {/* whitespace-pre-wrap keeps the admin's line breaks; React escapes all HTML */}
        <p className="mt-3 whitespace-pre-wrap break-words text-sm text-gray-700">{post.body}</p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3 text-xs text-gray-500">
          <span>
            Posted by{' '}
            {post.author_id ? (
              <Link to={`/alumni/${post.author_id}`} className="font-semibold text-navy hover:underline">
                {author}
              </Link>
            ) : (
              author
            )}{' '}
            · {formatDate(post.created_at)}
          </span>
          {canDelete && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onDelete(post.id)}
              className="rounded-lg px-2 py-1 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  )
}