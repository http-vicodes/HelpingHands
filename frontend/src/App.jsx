import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import HomePage from './Pages/HomePage'
import FindOpportunities from './Pages/FindOpportunities'
import MyProfile from './Pages/MyProfile'
import OrganiserDashboardPage from './Pages/OrganiserDashboardPage'
import SignUpPage from './Pages/SignUpPage'
import './App.css'

function App() {

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/opportunities" element={<FindOpportunities />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/organiserdash" element={<OrganiserDashboardPage />} />
        <Route path="signup" element={<SignUpPage />} />
      </Route>
    </Routes>
  )

}

export default App
