"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/utils/supabase-client'
import { useAuth } from '@/contexts/auth-context'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function ProgressGraph() {
  const [data, setData] = useState([])
  const [error, setError] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  const fetchData = async () => {
    try {
      if (!user) throw new Error('User not authenticated')

      const { data: moodData, error: moodError } = await supabase
        .from('moods')
        .select('date, mood')
        .eq('user_id', user.id)
        .order('date', { ascending: true })

      if (moodError) throw moodError

      const { data: taskData, error: taskError } = await supabase
        .from('tasks')
        .select('created_at, completed')
        .eq('user_id', user.id)

      if (taskError) throw taskError

      const processedData = moodData.map((moodItem) => {
        const date = moodItem.date
        const tasksCompleted = taskData.filter(
          (task) => task.created_at.split('T')[0] === date && task.completed
        ).length

        return {
          date,
          mood: ['sad', 'angry', 'neutral', 'happy', 'excited'].indexOf(moodItem.mood),
          tasksCompleted,
        }
      })

      setData(processedData)
    } catch (error) {
      setError(error.message || 'An error occurred while fetching data')
    }
  }

  if (error) {
    return <div className="text-red-500">{error}</div>
  }

  return (
    <div className="bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Progress Graph</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#888" />
          <YAxis yAxisId="left" stroke="#8884d8" />
          <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
          <Tooltip />
          <Legend />
          <Line yAxisId="left" type="monotone" dataKey="mood" stroke="#8884d8" activeDot={{ r: 8 }} />
          <Line yAxisId="right" type="monotone" dataKey="tasksCompleted" stroke="#82ca9d" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
