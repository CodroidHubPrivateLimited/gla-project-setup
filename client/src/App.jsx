import { useState } from 'react'
import './App.css'
import LoginPage from './Pages/Login Page/loginPage'
import ChatPage from './Pages/ChatPage'
import { SocketProvider } from './context/SocketContext'


function App() {
  const [token, setToken] = useState(() => localStorage.getItem('Token'))

  function handleLogout() {
    localStorage.removeItem('Token')
    setToken(null)
  }

  if (!token) return <LoginPage onLogin={setToken} />

  return <SocketProvider key={token} token={token}><ChatPage token={token} onLogout={handleLogout} /></SocketProvider>
}

export default App
