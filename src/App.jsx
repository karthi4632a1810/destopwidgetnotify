import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import Spinner from './components/ui/Spinner'

// Lazy-load pages for faster startup
const Dashboard         = lazy(() => import('./pages/Dashboard'))
const CreateWidget      = lazy(() => import('./pages/CreateWidget/index'))
const ManageWidgets     = lazy(() => import('./pages/ManageWidgets'))
const Settings          = lazy(() => import('./pages/Settings'))
const NotificationCenter= lazy(() => import('./pages/NotificationCenter'))
const MusicLibrary      = lazy(() => import('./pages/MusicLibrary'))
const Logs              = lazy(() => import('./pages/Logs'))
const About             = lazy(() => import('./pages/About'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full">
      <Spinner size="lg" />
    </div>
  )
}

export default function App() {
  return (
    <MainLayout>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/"                    element={<Dashboard />} />
          <Route path="/create"              element={<CreateWidget />} />
          <Route path="/manage"              element={<ManageWidgets />} />
          <Route path="/settings"            element={<Settings />} />
          <Route path="/notifications"       element={<NotificationCenter />} />
          <Route path="/music"               element={<MusicLibrary />} />
          <Route path="/logs"                element={<Logs />} />
          <Route path="/about"               element={<About />} />
          <Route path="*"                    element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </MainLayout>
  )
}
