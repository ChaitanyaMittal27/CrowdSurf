import { Outlet } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'

function RootLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default RootLayout
