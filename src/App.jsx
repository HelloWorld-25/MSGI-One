import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ProfileEdit from './pages/ProfileEdit'
import MapPage from './pages/MapPage'
import Directory from './pages/Directory'
import ProfileDetail from './pages/ProfileDetail'
import Network from './pages/Network'
import Feed from './pages/Feed'
import Chat from './pages/Chat'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Pages only for logged-in users */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/map" element={<MapPage />} />
              <Route path="/directory" element={<Directory />} />
              <Route path="/alumni/:id" element={<ProfileDetail />} />
              <Route path="/network" element={<Network />} />
              <Route path="/feed" element={<Feed />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/chat/:id" element={<Chat />} />
              <Route path="/profile/edit" element={<ProfileEdit />} />
            </Route>
          </Route>

          {/* Anything else */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}