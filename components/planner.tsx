"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/utils/supabase-client'
import { useAuth } from '@/contexts/auth-context'

interface Event {
  id: string
  title: string
  date: string
  time: string
}

export default function Planner() {
  const [events, setEvents] = useState<Event[]>([])
  const [newEvent, setNewEvent] = useState({ title: '', date: '', time: '' })
  const [error, setError] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchEvents()
    }
  }, [user])

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true })

      if (error) throw error
      setEvents(data)
    } catch (error) {
      setError(error.message || 'An error occurred while fetching events')
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    try {
      const { data, error } = await supabase
        .from('events')
        .insert([{ ...newEvent, user_id: user.id }])

      if (error) throw error
      setNewEvent({ title: '', date: '', time: '' })
      fetchEvents()
    } catch (error) {
      setError(error.message || 'An error occurred while adding event')
    }
  }

  return (
    <div className="bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Planner</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="flex flex-col space-y-2">
          <input
            type="text"
            value={newEvent.title}
            onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
            placeholder="Event title"
            className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
          <input
            type="date"
            value={newEvent.date}
            onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
            className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
          <input
            type="time"
            value={newEvent.time}
            onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
            className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
          <button type="submit" className="p-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors">
            Add Event
          </button>
        </div>
      </form>
      <ul className="space-y-2">
        {events.map((event: Event) => (
          <li key={event.id} className="text-gray-900 dark:text-white">
            {event.title} - {event.date} at {event.time}
          </li>
        ))}
      </ul>
    </div>
  )
}

