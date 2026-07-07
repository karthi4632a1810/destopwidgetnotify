import React from 'react'
import TitleBar from './TitleBar'
import Sidebar from './Sidebar'

export default function MainLayout({ children }) {
  return (
    <div className="flex flex-col h-screen bg-bg-base overflow-hidden">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-bg-base">
          <div className="h-full page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
