
import { NavLink } from 'react-router'
const NavBar = () => {
    return <div className="flex justify-around border-b-1 mb-3 p-2 w-screen">
        <div className="font-bold text-2xl flex items-center">
            <h1 className="text-green-600 ">Helping</h1><h1 className="text-orange-400 text-bold">Hands</h1>
        </div>
        <nav className="flex justify-between font-medium">
            <NavLink to="/" className="m-5">Home</NavLink>
            <NavLink to="/opportunities" className="m-5">Find Opportunities</NavLink>
            <NavLink to="/dashboard" className="m-5">My Dashboard</NavLink>
            <NavLink to="/calendar" className="m-5">Calendar</NavLink>
            <NavLink to="/profile" className="m-5">My Profile</NavLink>
            <NavLink to="/signout" className="m-5">Sign Out</NavLink>
        </nav>
    </div>
}

export default NavBar