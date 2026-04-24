import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import PropertiesPage from './pages/PropertiesPage.jsx'
import ClientsPage from './pages/ClientsPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AppLayout from './components/AppLayout.jsx'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        element={(
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        )}
      >
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/clients" element={<ClientsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/properties" replace />} />
    </Routes>
  )
}

export default App
