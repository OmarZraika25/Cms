import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/useAuth.jsx'

function AppLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const onLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="title">CRM Frontend</h1>
          <p className="subtitle">Signed in as {user?.username}</p>
        </div>
        <button type="button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <nav className="tabs">
        <NavLink to="/properties">Properties</NavLink>
        <NavLink to="/clients">Clients</NavLink>
      </nav>

      <main className="page-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
