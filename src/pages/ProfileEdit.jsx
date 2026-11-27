import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import CityPicker from '../components/CityPicker'
import SkillsInput from '../components/SkillsInput'
import { DEPARTMENTS, getBatchYears } from '../data/constants'

// Returns a clean URL, null (empty), or undefined (invalid)
function cleanLinkedIn(input) {
  const text = input.trim()
  if (!text) return null
  const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`
  try {
    const url = new URL(withProtocol)
    if (!url.hostname.endsWith('linkedin.com')) return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

function Label({ children, required }) {
  return (
    <label className="mb-1 block text-sm font-semibold text-gray-700">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  )
}

export default function ProfileEdit() {
  const { user, profile, refreshProfile } = useAuth()

  const [form, setForm] = useState(() => ({
    full_name: profile?.full_name ?? '',
    batch_year: profile?.batch_year ? String(profile.batch_year) : '',
    department: profile?.department ?? '',
    company: profile?.company ?? '',
    job_role: profile?.job_role ?? '',
    linkedin_url: profile?.linkedin_url ?? '',
    open_to_mentor: profile?.open_to_mentor ?? false,
  }))
  const [skills, setSkills] = useState(profile?.skills ?? [])
  const [location, setLocation] = useState(
    profile?.city && profile?.lat != null
      ? { city: profile.city, country: profile.country, lat: profile.lat, lng: profile.lng }
      : null
  )

  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }))
    setSaved(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaved(false)

    if (!form.full_name.trim()) return setError('Please enter your full name.')
    if (!form.batch_year) return setError('Please choose your batch (graduation) year.')
    if (!form.department) return setError('Please choose your department.')
    if (!location) return setError('Please pick your city so you appear on the map.')

    const linkedin = cleanLinkedIn(form.linkedin_url)
    if (linkedin === undefined) {
      return setError('LinkedIn URL must be a linkedin.com link, e.g. linkedin.com/in/yourname')
    }

    setSaving(true)
    const { error: saveError } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: form.full_name.trim(),
      batch_year: Number(form.batch_year),
      department: form.department,
      company: form.company.trim() || null,
      job_role: form.job_role.trim() || null,
      city: location.city,
      country: location.country,
      lat: location.lat,
      lng: location.lng,
      skills,
      linkedin_url: linkedin,
      open_to_mentor: form.open_to_mentor,
    })
    setSaving(false)

    if (saveError) {
      setError(saveError.message)
      return
    }

    await refreshProfile() // updates the name in the navbar too
    setSaved(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-5 flex items-center gap-4">
        <Avatar name={form.full_name || '?'} size="lg" />
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Your profile</h1>
          <p className="text-sm text-gray-500">
            This is what other MSGIans see on the map and in the directory.
          </p>
        </div>
      </div>

      {saved && (
        <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
          ✅ Profile saved!{' '}
          <Link to="/map" className="font-semibold underline">
            Go to the map
          </Link>
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5 p-5">
        <div>
          <Label required>Full name</Label>
          <input
            className="input"
            value={form.full_name}
            onChange={(e) => setField('full_name', e.target.value)}
            placeholder="e.g. Priya Raman"
            maxLength={80}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label required>Batch (graduation year)</Label>
            <select
              className="input"
              value={form.batch_year}
              onChange={(e) => setField('batch_year', e.target.value)}
            >
              <option value="">Select year</option>
              {getBatchYears().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label required>Department</Label>
            <select
              className="input"
              value={form.department}
              onChange={(e) => setField('department', e.target.value)}
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Company</Label>
            <input
              className="input"
              value={form.company}
              onChange={(e) => setField('company', e.target.value)}
              placeholder="e.g. Zoho"
              maxLength={80}
            />
          </div>
          <div>
            <Label>Role / job title</Label>
            <input
              className="input"
              value={form.job_role}
              onChange={(e) => setField('job_role', e.target.value)}
              placeholder="e.g. Software Engineer"
              maxLength={80}
            />
          </div>
        </div>

        <div>
          <Label required>City you live in</Label>
          <CityPicker
            value={location}
            onChange={(loc) => {
              setLocation(loc)
              setSaved(false)
            }}
          />
          <p className="mt-1 text-xs text-gray-500">
            Your city is shown on the map, never your exact address.
          </p>
        </div>

        <div>
          <Label>Skills</Label>
          <SkillsInput
            value={skills}
            onChange={(s) => {
              setSkills(s)
              setSaved(false)
            }}
          />
        </div>

        <div>
          <Label>LinkedIn URL</Label>
          <input
            className="input"
            value={form.linkedin_url}
            onChange={(e) => setField('linkedin_url', e.target.value)}
            placeholder="linkedin.com/in/yourname"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <span>
            <span className="block text-sm font-semibold text-gray-900">I'm open to mentor</span>
            <span className="block text-xs text-gray-500">
              Students and younger alumni can find you as a mentor.
            </span>
          </span>
          <input
            type="checkbox"
            className="peer sr-only"
            checked={form.open_to_mentor}
            onChange={(e) => setField('open_to_mentor', e.target.checked)}
          />
          <span className="relative h-6 w-11 shrink-0 rounded-full bg-gray-300 transition peer-checked:bg-gold after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
        </label>

        <button type="submit" disabled={saving} className="btn-primary w-full py-3">
          {saving ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </div>
  )
}