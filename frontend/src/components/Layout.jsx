import { Outlet } from 'react-router' // The place in Layout where the current page appears.
import NavBar from './NavBar'
import Footer from './Footer'

function Layout() {
    return (
        <div className="min-h-screen flex flex-col bg-amber-50">
            <NavBar />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

export default Layout