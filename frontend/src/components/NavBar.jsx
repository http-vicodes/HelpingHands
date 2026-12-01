
import { NavLink } from 'react-router'
import { SignInButton, useClerk, useUser } from '@clerk/react'

const NavBar = () => {
    const { isLoaded, isSignedIn } = useUser()
    const { signOut } = useClerk()

    return <div className="bg-white flex justify-around shadow-md mb-1 p-2 w-screen">
        <div className="font-nunito font-bold text-2xl flex items-center">
            <h1 className="text-green-600 ">Helping</h1><h1 className="text-orange-400 text-bold">Hands</h1>
        </div>
        <nav className="flex justify-between font-medium font-nunito">
            <NavLink to="/" className="m-5 hover:bg-blue-600 hover:text-white p-3 rounded-md">Home</NavLink>
            <NavLink to="/opportunities" className="m-5 hover:bg-blue-600 hover:text-white p-3 rounded-md">Find Opportunities</NavLink>
            <NavLink to="/dashboard" className="m-5 hover:bg-blue-600 hover:text-white p-3 rounded-md">My Dashboard</NavLink>
            <NavLink to="/calendar" className="m-5 hover:bg-blue-600 hover:text-white p-3 rounded-md">Calendar</NavLink>
            <NavLink to="/profile" className="m-5 hover:bg-blue-600 hover:text-white p-3 rounded-md">My Profile</NavLink>
            {
                isLoaded && (
                    isSignedIn
                        ? <button type="button" onClick={() => signOut()} className="m-5 hover:bg-blue-600 hover:text-white p-3 rounded-md">Sign Out</button>
                        : <SignInButton mode="modal" forceRedirectUrl="/profile" signUpForceRedirectUrl="/profile">
                            <button type="button" className="m-5 hover:bg-blue-600 hover:text-white p-3 rounded-md">Sign In</button>
                        </SignInButton>
                )
            }
        </nav>
    </div>
}

export default NavBar