import { Routes, Route } from 'react-router'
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
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/editprofile" element={<EditProfile />} />
        <Route path="/dashboard" element={<VolunteerDashboardPage />} />
        <Route path="signup" element={<SignUpPage />} />
      </Route>
    </Routes>
  )

}

export default App
