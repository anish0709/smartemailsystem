import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import MailboxPage from './pages/MailboxPage'
import SignupPage from './pages/SignupPage'

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/mailbox"
          element={
            <PrivateRoute>
              <MailboxPage />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
