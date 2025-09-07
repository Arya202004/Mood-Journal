"use client"

import { useState } from 'react'
import { supabase } from '@/utils/supabase-client'
import { useAuth } from '@/contexts/auth-context'

export default function MoodTracker() {
  const [mood, setMood] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user } = useAuth()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    try {
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('moods')
        .insert([{ user_id: user.id, mood, date: new Date().toISOString().split('T')[0] }])
      
      if (error) throw error
      
      setSuccess('Mood logged successfully!')
      setMood('')
    } catch (error) {
      setError(error.message || 'An error occurred while logging mood')
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Mood Tracker</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {success && <p className="text-green-500 mb-4">{success}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="mood" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            How are you feeling today?
          </label>
          <select
            id="mood"
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          >
            <option value="">Select your mood</option>
            <option value="happy">Happy</option>
            <option value="neutral">Neutral</option>
            <option value="sad">Sad</option>
            <option value="angry">Angry</option>
            <option value="excited">Excited</option>
          </select>
        </div>
        <button 
          type="submit" 
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Log Mood
        </button>
      </form>
    </div>
  )
}
