import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import ProfileCard from '../components/ProfileCard'
import Spinner from '../components/Spinner'

const PAGE_SIZE = 24

const EMPTY_FILTERS = {
  batch: '',
  department: '',
  city: '',
  skill: '',
  mentorsOnly: false,
}

function FilterSelect({ label, value, onChange, options, allLabel }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-600">{label}</label>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default function Directory() {
  const { user } = useAuth()

  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sort, setSort] = useState('name')
  const [showFilters, setShowFilters] = useState(false) // only matters on phones
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Load everyone once
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const { data, error: fetchError } = await supabase
          .from('profiles')
          .select(
            'id, full_name, batch_year, department, company, job_role, city, country, skills, open_to_mentor'
          )
          .limit(1000)

        if (cancelled) return
        if (fetchError) setError(fetchError.message)
        else setPeople(data ?? [])
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load the directory.')
      }
      if (!cancelled) setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Build the dropdown options from the real data
  const options = useMemo(() => {
    const batches = new Set()
    const departments = new Set()
    const cities = new Set()
    const skillCount = new Map() // lowercase -> { label, count }

    for (const p of people) {
      if (p.batch_year) batches.add(p.batch_year)
      if (p.department) departments.add(p.department)
      if (p.city) cities.add(p.city)
      for (const s of p.skills ?? []) {
        const key = s.toLowerCase()
        const entry = skillCount.get(key)
        if (entry) entry.count += 1
        else skillCount.set(key, { label: s, count: 1 })
      }
    }

    return {
      batches: [...batches].sort((a, b) => b - a).map((b) => ({ value: String(b), label: String(b) })),
      departments: [...departments].sort().map((d) => ({ value: d, label: d })),
      cities: [...cities].sort().map((c) => ({ value: c, label: c })),
      skills: [...skillCount.entries()]
        .sort((a, b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label))
        .map(([key, v]) => ({ value: key, label: `${v.label} (${v.count})` })),
    }
  }, [people])

  // Apply search + filters + sorting
  const results = useMemo(() => {
    const q = search.trim().toLowerCase()

    const filtered = people.filter((p) => {
      if (q) {
        const haystack = [p.full_name, p.company, p.job_role, p.city, p.country, p.department]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      if (filters.batch && String(p.batch_year) !== filters.batch) return false
      if (filters.department && p.department !== filters.department) return false
      if (filters.city && p.city !== filters.city) return false
      if (filters.skill && !(p.skills ?? []).some((s) => s.toLowerCase() === filters.skill)) {
        return false
      }
      if (filters.mentorsOnly && !p.open_to_mentor) return false
      return true
    })

    filtered.sort((a, b) => {
      if (sort === 'batch') {
        return (b.batch_year ?? 0) - (a.batch_year ?? 0) || a.full_name.localeCompare(b.full_name)
      }
      return (a.full_name || '').localeCompare(b.full_name || '')
    })

    return filtered
  }, [people, search, filters, sort])

  // Go back to the first page whenever the results change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [search, filters, sort])

  function setFilter(name, value) {
    setFilters((f) => ({ ...f, [name]: value }))
  }

  const activeFilterCount =
    [filters.batch, filters.department, filters.city, filters.skill].filter(Boolean).length +
    (filters.mentorsOnly ? 1 : 0)
  const hasAnyFilter = activeFilterCount > 0 || search.trim() !== ''

  function clearAll() {
    setSearch('')
    setFilters(EMPTY_FILTERS)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold text-navy">Alumni directory</h1>
        <p className="text-sm text-gray-500">
          Find MSGIans by name, company, batch, city or skill.
        </p>
      </div>

      {/* Search + filters */}
      <div className="card mb-5 space-y-4 p-4">
        <div className="flex gap-2">
          <input
            type="search"
            className="input"
            placeholder="Search by name, company, role or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="btn-outline shrink-0 md:hidden"
          >
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>
        </div>

        <div className={`${showFilters ? 'grid' : 'hidden'} grid-cols-2 gap-3 md:grid md:grid-cols-4`}>
          <FilterSelect
            label="Batch"
            value={filters.batch}
            onChange={(v) => setFilter('batch', v)}
            options={options.batches}
            allLabel="All batches"
          />
          <FilterSelect
            label="Department"
            value={filters.department}
            onChange={(v) => setFilter('department', v)}
            options={options.departments}
            allLabel="All departments"
          />
          <FilterSelect
            label="City"
            value={filters.city}
            onChange={(v) => setFilter('city', v)}
            options={options.cities}
            allLabel="All cities"
          />
          <FilterSelect
            label="Skill"
            value={filters.skill}
            onChange={(v) => setFilter('skill', v)}
            options={options.skills}
            allLabel="All skills"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#1B2A6B]"
              checked={filters.mentorsOnly}
              onChange={(e) => setFilter('mentorsOnly', e.target.checked)}
            />
            🎓 Open to mentor only
          </label>

          <div className="flex items-center gap-3">
            <select
              className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort by"
            >
              <option value="name">Sort: Name A-Z</option>
              <option value="batch">Sort: Newest batch</option>
            </select>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={clearAll}
                className="text-sm font-semibold text-navy hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {loading && <Spinner />}

      {error && (
        <div className="card mx-auto max-w-sm p-5 text-center">
          <p className="font-bold text-red-700">Could not load the directory</p>
          <p className="mt-1 text-sm text-gray-600">{error}</p>
          <button
            type="button"
            className="btn-primary mt-4"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <p className="mb-3 text-sm text-gray-600">
            Showing <span className="font-bold text-navy">{results.length}</span> of{' '}
            {people.length} MSGIan{people.length === 1 ? '' : 's'}
          </p>

          {results.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="font-bold text-navy">No one matches those filters</p>
              <p className="mt-1 text-sm text-gray-500">
                Try a different search or remove a filter.
              </p>
              {hasAnyFilter && (
                <button type="button" onClick={clearAll} className="btn-gold mt-4">
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.slice(0, visibleCount).map((p) => (
                  <ProfileCard key={p.id} p={p} isMe={p.id === user?.id} />
                ))}
              </div>

              {visibleCount < results.length && (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Show more ({results.length - visibleCount} left)
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}