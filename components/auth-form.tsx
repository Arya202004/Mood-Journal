"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/utils/supabase-client'

export default function AuthForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [view, setView] = useState('sign-in')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${location.origin}/auth/callback`,
        },
      })
      if (error) throw error
      setView('check-email')
    } catch (error) {
      setError(error.message || 'An error occurred during sign up')
    } finally {
      setLoading(false)
    }
  }

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push('/dashboard')
    } catch (error) {
      setError(error.message || 'An error occurred during sign in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col space-y-4 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {view === 'sign-in' ? 'Sign In' : view === 'sign-up' ? 'Sign Up' : 'Check Your Email'}
      </h1>
      {error && <p className="text-red-500">{error}</p>}
      {view === 'check-email' ? (
        <p className="text-gray-600 dark:text-gray-300">Please check your email for a confirmation link.</p>
      ) : (
        <form onSubmit={view === 'sign-in' ? handleSignIn : handleSignUp} className="flex flex-col space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
          <button 
            type="submit" 
            className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Loading...' : (view === 'sign-in' ? 'Sign In' : 'Sign Up')}
          </button>
        </form>
      )}
      {view !== 'check-email' && (
        <button
          onClick={() => setView(view === 'sign-in' ? 'sign-up' : 'sign-in')}
          className="text-blue-500 hover:underline dark:text-blue-400"
        >
          {view === 'sign-in' ? 'Don\'t have an account? Sign Up' : 'Already have an account? Sign In'}
        </button>
      )}
    </div>
  )
}
