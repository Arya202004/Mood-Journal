"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/utils/supabase-client'
import { useAuth } from '@/contexts/auth-context'

export default function TaskPredictor() {
  const [predictedTasks, setPredictedTasks] = useState([])
  const [error, setError] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      predictTasks()
    }
  }, [user])

  const predictTasks = async () => {
    try {
      if (!user) throw new Error('User not authenticated')

      const { data: moodData, error: moodError } = await supabase
        .from('moods')
        .select('mood')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)

      if (moodError) throw moodError

      if (moodData && moodData.length > 0) {
        const currentMood = moodData[0].mood

        const { data: taskData, error: taskError } = await supabase
          .from('tasks')
          .select('task, completed')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (taskError) throw taskError

        // Predict tasks based on current mood and past behavior
        const uncompletedTasks = taskData.filter(t => !t.completed).map(t => t.task)
        const recommendedTasks = []

        if (currentMood === 'happy' || currentMood === 'excited') {
          recommendedTasks.push('Take on a challenging task')
          recommendedTasks.push('Learn something new')
        } else if (currentMood === 'sad' || currentMood === 'angry') {
          recommendedTasks.push('Do a simple, achievable task')
          recommendedTasks.push('Take a short break')
        }

        setPredictedTasks([...new Set([...recommendedTasks, ...uncompletedTasks])].slice(0, 5))
      }
    } catch (error) {
      setError(error.message || 'An error occurred while predicting tasks')
    }
  }

  return (
    <div className="bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Task Predictor</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <ul className="list-disc pl-5 text-gray-900 dark:text-white">
        {predictedTasks.map((task, index) => (
          <li key={index}>{task}</li>
        ))}
      </ul>
    </div>
  )
}

