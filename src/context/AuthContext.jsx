import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  // We remember WHICH user the profile belongs to, so we never show a stale profile
  const [profileState, setProfileState] = useState({ id: null, data: null })

  const user = session?.user ?? null
  const userId = user?.id ?? null

  // 1. Watch the login session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // 2. Load the profile of the logged-in user
  const loadProfile = useCallback(async (id) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    if (error) console.error('Could not load profile:', error.message)
    setProfileState({ id, data: data ?? null })
  }, [])

  useEffect(() => {
    if (userId) loadProfile(userId)
  }, [userId, loadProfile])

  const profile = profileState.id === userId ? profileState.data : null
  // "loading" stays true until we know the session AND the profile
  const loading = authLoading || (userId !== null && profileState.id !== userId)

  const value = {
    session,
    user,
    profile,
    loading,
    isAdmin: !!profile?.is_admin,
    refreshProfile: () => (userId ? loadProfile(userId) : Promise.resolve()),
    signUp: (email, password, fullName) =>
      supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      }),
    signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}