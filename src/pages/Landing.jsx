import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo'
import Spinner from '../components/Spinner'

const FEATURES = [
  {
    title: 'Find MSGIans worldwide',
    text: 'Explore a live map of alumni across the globe and see who is living in your city.',
  },
  {
    title: 'Network and collaborate',
    text: 'Connect across batches and professions, find mentors, and grow together.',
  },
  {
    title: 'Stay close to the community',
    text: 'Get announcements and events from MSGI, all in one place.',
  },
]

const STEPS = [
  { n: '1', title: 'Create your profile', text: 'Add your batch, company, skills and the city you live in.' },
  { n: '2', title: 'Discover MSGIans', text: 'Browse the world map or search the directory by batch, city or skill.' },
  { n: '3', title: 'Connect and chat', text: 'Send a request, and once accepted, message each other live.' },
]

export default function Landing() {
  const { user, loading } = useAuth()

  if (loading) return <Spinner className="min-h-screen" />
  if (user) return <Navigate to="/map" replace />

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-navy">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo light />
          <div className="flex gap-2">
            <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">
              Log in
            </Link>
            <Link to="/signup" className="btn-gold">
              Join now
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-4 pb-20 pt-14 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gold">
            Meenakshi Sundararajan Group of Institutions
          </p>
          <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            Bringing every <span className="text-gold">MSGIan</span> together
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-white/80">
            MSGI One is the alumni network that connects graduates across batches,
            professions and continents.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/signup" className="btn-gold px-8 py-3 text-base">
              Create your profile
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-lg border border-white/40 px-8 py-3 text-base font-semibold text-white hover:bg-white/10"
            >
              I already have an account
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto -mt-10 grid max-w-5xl gap-4 px-4 pb-16 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="card p-6">
            <div className="mb-3 h-1.5 w-10 rounded bg-gold" />
            <h3 className="font-bold text-navy">{f.title}</h3>
            <p className="mt-1 text-sm text-gray-600">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="bg-gray-50 py-14">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-2xl font-extrabold text-navy">How it works</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold text-lg font-extrabold text-navy">
                  {s.n}
                </div>
                <h3 className="mt-3 font-bold text-navy">{s.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/signup" className="btn-primary px-8 py-3 text-base">
              Join MSGI One
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-500">
        MSGI One · Bringing every MSGIan together
      </footer>
    </div>
  )
}