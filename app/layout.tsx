import './globals.css'
import { Inter } from 'next/font/google'
import { AuthProvider } from '@/contexts/auth-context'
import MotivationalQuote from '@/components/motivational-quote'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Mood Journal',
  description: 'Track your mood and tasks',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 bg-fixed`}>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <header className="bg-white bg-opacity-80 shadow-md">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <h1 className="text-2xl font-bold text-gray-900">Mood Journal</h1>
              </div>
            </header>
            <main className="flex-grow container mx-auto px-4 py-8">
              {children}
            </main>
            <footer className="bg-white bg-opacity-80 shadow-md mt-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <MotivationalQuote />
              </div>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}

