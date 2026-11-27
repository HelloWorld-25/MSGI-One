import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo'

export default function Signup() {
  const { user, signUp } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user && !submitting) return <Navigate to="/profile/edit" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')

    if (password.length < 6) return setError('Password must be at least 6 characters.')
    if (password !== confirm) return setError('Passwords do not match.')

    setSubmitting(true)
    const { data, error } = await signUp(email.trim(), password, fullName.trim())
    setSubmitting(false)

    if (error) {
      setError(error.message)
      return
    }

    if (data.session) {
      // Email confirmation is OFF: we are logged in already
      navigate('/profile/edit', { replace: true })
    } else {
      // Email confirmation is ON: user must click the link in their inbox
      setInfo('Account created! Please check your email and click the confirmation link, then log in.')
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-10">
      <div className="mb-6 text-center">
        <Logo to="/" showTagline />
      </div>

      <div className="card w-full max-w-sm p-6">
        <h1 className="text-xl font-extrabold text-navy">Join MSGI One</h1>
        <p className="mb-5 text-sm text-gray-500">Create your account in under a minute.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Full name</label>
            <input
              type="text"
              required
              autoComplete="name"
              className="input"
              placeholder="e.g. Priya Raman"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Password</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              className="input"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Confirm password</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              className="input"
              placeholder="Type it again"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          {info && (
            <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{info}</p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          Already a member?{' '}
          <Link to="/login" className="font-semibold text-navy hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}