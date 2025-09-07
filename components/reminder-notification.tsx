"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/utils/supabase-client'
import { useAuth } from '@/contexts/auth-context'

export default function ReminderNotifications() {
  const [reminders, setReminders] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchReminders()
      const interval = setInterval(fetchReminders, 60000) // Check every minute
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchReminders = async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', new Date().toISOString())
      .order('date', { ascending: true })
      .limit(5)

    if (error) {
      console.error('Error fetching reminders:', error)
    } else {
      setReminders(data)
    }
  }

  const sendNotification = (reminder) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Reminder', {
        body: `${reminder.title} at ${reminder.time}`,
      })
    }
  }

  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission()
    }
  }, [])

  useEffect(() => {
    reminders.forEach((reminder) => {
      const reminderTime = new Date(`${reminder.date}T${reminder.time}`)
      const timeUntilReminder = reminderTime.getTime() - Date.now()
      if (timeUntilReminder > 0) {
        setTimeout(() => sendNotification(reminder), timeUntilReminder)
      }
    })
  }, [reminders])

  return null // This component doesn't render anything visible
}

