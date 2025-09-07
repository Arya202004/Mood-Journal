"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/utils/supabase-client'
import { useAuth } from '@/contexts/auth-context'

export default function TaskManager() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchTasks()
    }
  }, [user])

  const fetchTasks = async () => {
    try {
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setTasks(data)
    } catch (error) {
      setError(error.message || 'An error occurred while fetching tasks')
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    try {
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('tasks')
        .insert([{ user_id: user.id, task: newTask, completed: false }])
    
      if (error) throw error
      
      setSuccess('Task added successfully!')
      setNewTask('')
      fetchTasks()
    } catch (error) {
      setError(error.message || 'An error occurred while adding task')
    }
  }

  const toggleTaskCompletion = async (taskId: string, completed: boolean) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ completed: !completed })
        .eq('id', taskId)
      
      if (error) throw error
      fetchTasks()
    } catch (error) {
      setError(error.message || 'An error occurred while updating task')
    }
  }

  return (
    <div className="bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Task Manager</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {success && <p className="text-green-500 mb-4">{success}</p>}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="flex items-center">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Enter a new task"
            className="flex-grow mr-2 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
          <button type="submit" className="p-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors">
            Add Task
          </button>
        </div>
      </form>
      <ul className="space-y-2">
        {tasks.map((task: any) => (
          <li key={task.id} className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTaskCompletion(task.id, task.completed)}
              className="form-checkbox h-5 w-5 text-indigo-600"
            />
            <span className={`${task.completed ? 'line-through' : ''} text-gray-900 dark:text-white`}>
              {task.task}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

