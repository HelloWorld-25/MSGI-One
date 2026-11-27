import { useMemo, useState } from 'react'
import cities from '../data/cities.json'

// value: { city, country, lat, lng } or null
export default function CityPicker({ value, onChange }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(!value)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return cities
      .filter(
        (c) => c.city.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        // cities that START with what you typed come first
        const aStarts = a.city.toLowerCase().startsWith(q) ? 0 : 1
        const bStarts = b.city.toLowerCase().startsWith(q) ? 0 : 1
        return aStarts - bStarts || a.city.localeCompare(b.city)
      })
      .slice(0, 8)
  }, [query])

  function choose(c) {
    onChange({ city: c.city, country: c.country, lat: c.lat, lng: c.lng })
    setQuery('')
    setOpen(false)
    setEditing(false)
  }

  // A city is already chosen: show it with a Change button
  if (value && !editing) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5">
        <span className="text-sm font-semibold text-gray-900">
          📍 {value.city}, {value.country}
        </span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-sm font-semibold text-navy hover:underline"
        >
          Change
        </button>
      </div>
    )
  }

  return (
    <div className="relative">
      <input
        type="text"
        className="input"
        placeholder="Type your city, e.g. Chennai or Dubai"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        autoComplete="off"
      />

      {open && query.trim() && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
            {results.length === 0 && (
              <li className="px-3 py-2 text-sm text-gray-500">
                No match. Pick the nearest big city instead.
              </li>
            )}
            {results.map((c) => (
              <li key={`${c.city}-${c.country}`}>
                <button
                  type="button"
                  onClick={() => choose(c)}
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50"
                >
                  <span className="font-semibold text-gray-900">{c.city}</span>
                  <span className="text-gray-500">, {c.country}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {value && (
        <button
          type="button"
          onClick={() => {
            setEditing(false)
            setQuery('')
            setOpen(false)
          }}
          className="mt-1 text-xs text-gray-500 hover:underline"
        >
          Cancel
        </button>
      )}
    </div>
  )
}