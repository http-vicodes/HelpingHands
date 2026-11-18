import { Outlet } from 'react-router' // The place in Layout where the current page appears.
import NavBar from './NavBar'
import Footer from './Footer'

function Layout() {
    return (
        <>  
            <NavBar />
            <main className="page h-screen bg-amber-50">
                <Outlet />
            </main>
            <Footer />
        </>
    )
}

export default Layout