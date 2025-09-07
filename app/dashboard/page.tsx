"use client"

import { useAuth } from '@/contexts/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import MoodTracker from '@/components/mood-tracker'
import TaskManager from '@/components/task-manager'
import ProgressGraph from '@/components/progress-graph'
import TaskPredictor from '@/components/task-predictor'
import MusicPlayer from '@/components/music-player'
import Planner from '@/components/planner'

export default function Dashboard() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-700 dark:text-gray-300">{user.email}</span>
          <button
            onClick={signOut}
            className="px-4 py-2 text-sm text-white bg-indigo-600 rounded hover:bg-indigo-700 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <MoodTracker />
        <TaskManager />
        <ProgressGraph />
        <TaskPredictor />
        <MusicPlayer />
        <Planner />
      </div>
    </div>
  )
}


