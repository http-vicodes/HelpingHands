import { Outlet } from 'react-router' // The place in Layout where the current page appears.
import NavBar from './NavBar'

function Layout() {
    return (
        <>
            <header className="site-header">
                <p className="brand">Personal Study Planner</p>
                <NavBar />
            </header>
            <main className="page">
                <Outlet />
            </main>
        </>
    )
}

export default Layout