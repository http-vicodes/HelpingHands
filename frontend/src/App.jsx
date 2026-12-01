import { Routes, Route } from 'react-router'
import { SignInButton, useAuth } from '@clerk/react'
import Layout from './components/Layout'
import HomePage from './Pages/HomePage'
import FindOpportunities from './Pages/FindOpportunities'
import MyProfile from './Pages/MyProfile'
import EditProfile from './Pages/EditProfile'
import VolunteerDashboardPage from './Pages/VolunteerDashboardPage'
import SignUpPage from './Pages/SignUpPage'
import './App.css'

function App() {

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/opportunities" element={<FindOpportunities />} />
        <Route path="/profile" element={<RequireAuth><MyProfile /></RequireAuth>} />
        <Route path="/editprofile" element={<RequireAuth><EditProfile /></RequireAuth>} />
        <Route path="/dashboard" element={<VolunteerDashboardPage />} />
        <Route path="signup" element={<SignUpPage />} />
      </Route>
    </Routes>
  )

}

function RequireAuth({ children }) {
  const { isLoaded, isSignedIn } = useAuth()

  if (!isLoaded) {
    return <p className="p-12">Checking your sign-in...</p>
  }

  if (!isSignedIn) {
    return (
      <div className="p-12 text-center">
        <p className="mb-4">Sign in to access your profile.</p>
        <SignInButton mode="modal" forceRedirectUrl="/profile" signUpForceRedirectUrl="/profile">
          <button type="button" className="rounded-md bg-green-700 p-3 text-white">Sign In</button>
        </SignInButton>
      </div>
    )
  }

  return children
}

export default App
