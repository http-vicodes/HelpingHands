import { useEffect } from 'react'
import { Link, Navigate, Routes, Route } from 'react-router'
import { useAuth, useUser } from '@clerk/react'
import Layout from './components/Layout'
import HomePage from './Pages/HomePage'
import FindOpportunities from './Pages/FindOpportunities'
import MyProfile from './Pages/MyProfile'
import EditProfile from './Pages/EditProfile'
import VolunteerDashboardPage from './Pages/VolunteerDashboardPage'
import SignInPage from './Pages/SignInPage'
import SignUpPage from './Pages/SignUpPage'
import './App.css'

function App() {
  const { isLoaded, isSignedIn } = useAuth()

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      sessionStorage.removeItem('profileId')
    }
  }, [isLoaded, isSignedIn])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/opportunities" element={<FindOpportunities />} />
        <Route path="/profile" element={<RequireAuth><MyProfile /></RequireAuth>} />
        <Route path="/editprofile" element={<RequireAuth><EditProfile /></RequireAuth>} />
        <Route path="/dashboard" element={<VolunteerDashboardPage />} />
        <Route path="/auth-redirect" element={<AuthRedirect />} />
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/signup/*" element={<SignUpPage />} />
      </Route>
    </Routes>
  )

}

function RequireAuth({ children }) {
  const { isLoaded, isSignedIn } = useUser()

  if (!isLoaded) {
    return <p className="p-12">Checking your sign-in...</p>
  }

  if (!isSignedIn) {
    return (
      <div className="p-12 text-center">
        <p className="mb-4">Sign in to access your profile.</p>
        <Link to="/sign-in" className="rounded-md bg-green-700 p-3 text-white">Sign In</Link>
      </div>
    )
  }

  return children
}

function AuthRedirect() {
  const { isLoaded, isSignedIn, user } = useUser()

  if (!isLoaded) {
    return <p className="p-12">Checking your account...</p>
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />
  }

  return <Navigate to={user?.unsafeMetadata?.accountType === 'student' ? '/profile' : '/'} replace />
}

export default App
