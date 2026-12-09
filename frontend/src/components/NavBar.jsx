
import { NavLink, useNavigate } from 'react-router'
import { useClerk, useUser } from '@clerk/react'

const NavBar = () => {
    const { isLoaded, isSignedIn, user } = useUser()
    const { signOut } = useClerk()
    const navigate = useNavigate()
    const isStudent = isSignedIn && user?.unsafeMetadata?.accountType === 'student'
    const isCharity = isSignedIn && user?.unsafeMetadata?.accountType === 'charity'

    async function handleSignOut() {
        navigate('/', { replace: true })
        await signOut()
    }

    return <div className="bg-white flex justify-around shadow-md mb-1 p-2 w-screen">
        <div className="font-nunito font-bold text-2xl flex items-center">
            <h1 className="text-green-600 ">Helping</h1><h1 className="text-orange-400 text-bold">Hands</h1>
        </div>
        <nav className="flex justify-between font-medium font-nunito">
            <NavLink to="/" className="m-5 hover:bg-green-700 hover:text-white p-3 rounded-md">Home</NavLink>
            <NavLink to="/opportunities" className="m-5 hover:bg-green-700 hover:text-white p-3 rounded-md">Find Opportunities</NavLink>
            {isStudent && <NavLink to="/dashboard" className="m-5 hover:bg-green-700 hover:text-white p-3 rounded-md">My Dashboard</NavLink>}
            {isStudent && <NavLink to="/calendar" className="m-5 hover:bg-green-700 hover:text-white p-3 rounded-md">Calendar</NavLink>}
            {isStudent && <NavLink to="/profile" className="m-5 hover:bg-green-700 hover:text-white p-3 rounded-md">My Profile</NavLink>}
            {isCharity && (
                <NavLink
                    className={({ isActive }) => `m-5 rounded-md p-3 hover:bg-green-700 hover:text-white ${isActive ? 'bg-green-800 text-white' : ''}`}
                    to="/organiser-dashboard"
                >
                    Organiser Dashboard
                </NavLink>
            )}
            {
                isLoaded && (
                    isSignedIn
                        ? <button type="button" onClick={handleSignOut} className="m-5 hover:bg-green-700 hover:text-white p-3 rounded-md">Sign Out</button>
                        : <>
                            <NavLink to="/sign-in" className="m-5 hover:bg-green-700 hover:text-white p-3 rounded-md">Sign In</NavLink>
                            <NavLink to="/signup" className="m-5 bg-orange-400 hover:bg-orange-500 text-white p-3 rounded-md">Sign Up</NavLink>
                        </>
                )
            }
        </nav>
    </div>
}

export default NavBar