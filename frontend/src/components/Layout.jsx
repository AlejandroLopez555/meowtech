import { Outlet } from 'react-router-dom'
import Footer from './Footer'
import Navbar from './Navbar'
import SetupDock from './SetupDock'
import SetupDrawer from './SetupDrawer'

export default function Layout() {
  return (
    <div className="relative isolate flex min-h-screen flex-col bg-page text-ink">
      <div aria-hidden="true" className="bg-tech pointer-events-none fixed inset-0 -z-10" />
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <Outlet />
      </main>
      <Footer />
      <SetupDock />
      <SetupDrawer />
    </div>
  )
}