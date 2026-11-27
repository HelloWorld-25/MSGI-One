import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import L from '../lib/leaflet'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { createClusterIcon, createPinIcon, createPopupHtml } from '../lib/mapMarkers'

const WORLD_CENTER = [22, 20]

function worldZoom(width) {
  return width < 600 ? 1 : 2
}

export default function MapPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()

  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const clusterRef = useRef(null)
  const navigateRef = useRef(navigate)

  const [alumni, setAlumni] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [onlyMentors, setOnlyMentors] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    navigateRef.current = navigate
  }, [navigate])

  // 1. Create the map ONE time
  useEffect(() => {
    const el = containerRef.current
    const map = L.map(el, {
      center: WORLD_CENTER,
      zoom: worldZoom(el.clientWidth),
      minZoom: 1,
      maxZoom: 18,
      zoomControl: false,
      worldCopyJump: true,
    })

    L.control.zoom({ position: 'bottomright' }).addTo(map)

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: createClusterIcon,
    })
    map.addLayer(cluster)

    // "View profile" inside a popup: navigate WITHOUT a full page reload
    map.on('popupopen', (e) => {
      const link = e.popup.getElement()?.querySelector('[data-nav]')
      if (!link) return
      link.addEventListener('click', (ev) => {
        ev.preventDefault()
        navigateRef.current(link.dataset.nav)
      })
    })

    mapRef.current = map
    clusterRef.current = cluster

    return () => {
      map.remove()
      mapRef.current = null
      clusterRef.current = null
    }
  }, [])

  // 2. Load alumni who have a location
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const { data, error: fetchError } = await supabase
          .from('profiles')
          .select(
            'id, full_name, batch_year, department, company, job_role, city, country, lat, lng, open_to_mentor'
          )
          .not('lat', 'is', null)
          .not('lng', 'is', null)
          .limit(1000)

        if (cancelled) return
        if (fetchError) setError(fetchError.message)
        else setAlumni(data ?? [])
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load alumni.')
      }
      if (!cancelled) setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const visible = useMemo(
    () => (onlyMentors ? alumni.filter((a) => a.open_to_mentor) : alumni),
    [alumni, onlyMentors]
  )
  const countryCount = useMemo(() => new Set(visible.map((a) => a.country)).size, [visible])

  // 3. Draw the pins whenever the list changes
  useEffect(() => {
    const cluster = clusterRef.current
    if (!cluster) return
    cluster.clearLayers()

    const markers = visible.map((p) => {
      const marker = L.marker([p.lat, p.lng], {
        icon: createPinIcon(p),
        title: p.full_name,
      })
      marker.bindPopup(createPopupHtml(p), {
        minWidth: 220,
        maxWidth: 260,
        autoPanPaddingTopLeft: [20, 90],
      })
      return marker
    })
    cluster.addLayers(markers)
  }, [visible])

  const hasLocation = profile?.lat != null && profile?.lng != null

  function flyToMe() {
    mapRef.current?.flyTo([profile.lat, profile.lng], 9, { duration: 1.2 })
  }

  function showWorld() {
    const map = mapRef.current
    if (!map) return
    map.flyTo(WORLD_CENTER, worldZoom(map.getContainer().clientWidth), { duration: 1 })
  }

  return (
    <div className="relative h-[calc(100dvh_-_8.6rem)] md:h-[calc(100dvh_-_3.6rem)]">
      {/* The map itself. "isolate" keeps Leaflet's layers from covering the navbar */}
      <div ref={containerRef} className="isolate h-full w-full bg-sky-100" />

      {/* Top overlay: stats and buttons */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-[1000] flex flex-col items-start gap-2">
        <div className="flex flex-wrap gap-2">
          <div className="pointer-events-auto rounded-xl bg-white px-4 py-2 text-sm text-gray-700 shadow-md ring-1 ring-gray-200">
            {loading ? (
              <span className="text-gray-500">Loading alumni...</span>
            ) : (
              <>
                <span className="font-extrabold text-navy">{visible.length}</span>{' '}
                MSGIan{visible.length === 1 ? '' : 's'} in{' '}
                <span className="font-extrabold text-navy">{countryCount}</span>{' '}
                countr{countryCount === 1 ? 'y' : 'ies'}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyMentors((v) => !v)}
            className={`pointer-events-auto rounded-xl px-3 py-2 text-sm font-semibold shadow-md ring-1 ${
              onlyMentors
                ? 'bg-gold text-navy ring-gold-dark'
                : 'bg-white text-gray-700 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            🎓 Mentors only
          </button>

          {hasLocation && (
            <button
              type="button"
              onClick={flyToMe}
              className="pointer-events-auto rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-md ring-1 ring-gray-200 hover:bg-gray-50"
            >
              📍 My city
            </button>
          )}

          <button
            type="button"
            onClick={showWorld}
            className="pointer-events-auto rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-md ring-1 ring-gray-200 hover:bg-gray-50"
          >
            🌍 World
          </button>
        </div>

        {profile && !hasLocation && (
          <div className="pointer-events-auto max-w-sm rounded-xl bg-gold px-4 py-2 text-sm text-navy shadow-md">
            You're not on the map yet.{' '}
            <Link to="/profile/edit" className="font-bold underline">
              Add your city
            </Link>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="pointer-events-none absolute inset-0 z-[1000] flex items-center justify-center p-4">
          <div className="card pointer-events-auto max-w-sm p-5 text-center">
            <p className="font-bold text-red-700">Could not load the map data</p>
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
      )}

      {/* Nobody on the map yet */}
      {!loading && !error && alumni.length === 0 && (
        <div className="pointer-events-none absolute inset-0 z-[1000] flex items-center justify-center p-4">
          <div className="card pointer-events-auto max-w-sm p-5 text-center">
            <p className="font-bold text-navy">No one is on the map yet</p>
            <p className="mt-1 text-sm text-gray-600">
              Complete your profile and pick your city to be the first pin.
            </p>
            <Link to="/profile/edit" className="btn-gold mt-4">
              Edit my profile
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}