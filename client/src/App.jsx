import { useState } from "react";
import "./App.css";

import LoginPage from "./Pages/Login Page/loginPage";
import RegistrationPage from "./Pages/Registration Page/registrationPage";
import ChatPage from "./Pages/ChatPage";

import { SocketProvider } from "./context/SocketContext";

function App() {
  const [token, setToken] = useState(() =>
    localStorage.getItem("Token")
  );

  const [showRegister, setShowRegister] = useState(false);

  function handleLogin(newToken) {
    localStorage.setItem("Token", newToken);
    setToken(newToken);
    setShowRegister(false);
  }

  function handleLogout() {
    localStorage.removeItem("Token");
    setToken(null);
  }

  // Not logged in
  if (!token) {
    if (showRegister) {
      return (
        <RegistrationPage
          onBackToLogin={() => setShowRegister(false)}
          onRegistered={() => setShowRegister(false)}
        />
      );
    }

    return (
      <LoginPage
        onLogin={handleLogin}
        onCreateAccount={() => setShowRegister(true)}
      />
    );
  }

  // Logged in
  return (
    <SocketProvider key={token} token={token}>
      <ChatPage
        token={token}
        onLogout={handleLogout}
      />
    </SocketProvider>
  );
}

export default App;