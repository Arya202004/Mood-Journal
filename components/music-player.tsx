"use client"

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { supabase } from '@/utils/supabase-client'

interface Song {
  id: string
  title: string
  artist: string
  mood: string
  file_url: string
}

export default function MusicPlayer() {
  const [currentMood, setCurrentMood] = useState('')
  const [songs, setSongs] = useState<Song[]>([])
  const [currentSong, setCurrentSong] = useState<Song | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (user) {
      fetchLatestMood()
      fetchSongs()
    }
  }, [user])

  const fetchLatestMood = async () => {
    try {
      const { data, error } = await supabase
        .from('moods')
        .select('mood')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)

      if (error) throw error

      if (data && data.length > 0) {
        setCurrentMood(data[0].mood)
      }
    } catch (error) {
      console.error('Error fetching mood:', error)
    }
  }

  const fetchSongs = async () => {
    try {
      const { data, error } = await supabase
        .from('music')
        .select('*')

      if (error) throw error

      setSongs(data)
    } catch (error) {
      setError('Error fetching songs')
    }
  }

  const playSong = (song: Song) => {
    setCurrentSong(song)
    setIsPlaying(true)
    if (audioRef.current) {
      audioRef.current.src = song.file_url
      audioRef.current.play()
    }
  }

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  return (
    <div className="bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Music Player</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Current Mood: {currentMood}</h3>
        <ul className="space-y-2">
          {songs.filter(song => song.mood === currentMood).map(song => (
            <li key={song.id} className="flex items-center justify-between">
              <span className="text-gray-900 dark:text-white">{song.title} - {song.artist}</span>
              <button
                onClick={() => playSong(song)}
                className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
              >
                Play
              </button>
            </li>
          ))}
        </ul>
      </div>
      {currentSong && (
        <div className="mt-4">
          <h4 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Now Playing</h4>
          <p className="text-gray-900 dark:text-white">{currentSong.title} - {currentSong.artist}</p>
          <audio ref={audioRef} onEnded={() => setIsPlaying(false)} />
          <button
            onClick={togglePlay}
            className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        </div>
      )}
    </div>
  )
}

