import React from "react"
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'
import { Toaster } from '@/components/ui/toaster'

// Removed Google font downloads (next/font/google) to avoid runtime
// failures when Google Fonts cannot be reached in the dev environment.
// The app falls back to system fonts defined in globals.css.

export const metadata: Metadata = {
  title: 'SkillLink - Career Marketplace',
  description: 'Connect jobs, skills, and opportunities. SkillLink is your career platform.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
