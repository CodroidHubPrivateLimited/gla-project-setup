import { useEffect, useState } from "react";
import "./App.css";
import LoginPage from "./Pages/Login Page/loginPage";
import RegistrationPage from "./Pages/Registration Page/registrationPage";
import ChatPage from "./Pages/ChatPage";
import ProfilePage from "./Pages/Profile Page/ProfilePage";
import CompleteProfile from "./Pages/Profile Page/CompleteProfile";
import { SocketProvider } from "./context/SocketContext";

const hasCompletedDetails = (profile) => {
    const hasText = (value) => typeof value === "string" && value.trim().length > 0;
    const hasSkill = (skills) => Array.isArray(skills) && skills.some(hasText);
    return hasText(profile?.bio) && hasSkill(profile?.skillsToTeach) && hasSkill(profile?.skillsToLearn);
};

function App() {
    const [token, setToken] = useState(localStorage.getItem("Token"));
    const [showRegister, setShowRegister] = useState(false);
    const [page, setPage] = useState("profile");
    const [profileStatus, setProfileStatus] = useState(null);

    useEffect(() => {
        async function checkProfile() {
            if (!token) return setProfileStatus(null);
            setProfileStatus(null);
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/profile/me`, { headers: { Authorization: `Bearer ${token}` } });
                if (!response.ok) throw new Error("Unable to check profile status");
                const data = await response.json();
                // The server flag is the saved source of truth. The details
                // fallback prevents older profiles from being sent back to
                // completion when their fields are already filled in.
                setProfileStatus(data.profileComplete === true || hasCompletedDetails(data.profile));
            } catch (error) {
                console.error("Profile check failed", error);
                setProfileStatus(true);
            }
        }
        checkProfile();
    }, [token]);

    function handleLogin(newToken) { localStorage.setItem("Token", newToken); setPage("profile"); setToken(newToken); }
    function handleLogout() { localStorage.removeItem("Token"); setToken(null); }

    if (!token) return showRegister ? <RegistrationPage onBackToLogin={() => setShowRegister(false)} onRegistered={() => setShowRegister(false)} /> : <LoginPage onLogin={handleLogin} onCreateAccount={() => setShowRegister(true)} />;

    return <SocketProvider key={token} token={token}>
        {profileStatus === false ? <CompleteProfile token={token} onComplete={() => { setProfileStatus(true); setPage("profile"); }} onLater={() => { setProfileStatus("skipped"); setPage("profile"); }} />
            : page === "profile" ? <ProfilePage token={token} profileStatus={profileStatus} onMessagesClick={() => setPage("chat")} onCompleteProfile={() => setProfileStatus(false)} />
                : <ChatPage token={token} onLogout={handleLogout} onProfile={() => setPage("profile")} />}
    </SocketProvider>;
}

export default App;
