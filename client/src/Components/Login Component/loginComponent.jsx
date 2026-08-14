import { useState } from "react";
import axios from "axios";

function LoginComponent({ onLogin }) {
    const [user, setUser] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setUser({
            ...user,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (!user.email || !user.password) {
            alert("Please enter email and password");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost:5000/api/loginRoute/api",
                user,
                {
                    withCredentials: true
                }
            );

            console.log("Login response:", response.data);

            const token = response.data.accessToken;

            if (!token) {
                console.error("No access token received:", response.data);
                alert("Login failed: Token not received");
                return;
            }

            localStorage.setItem("Token", token);

            onLogin(token);

        } catch (error) {
            console.error("Login Error:", error);

            if (error.response) {
                alert(
                    error.response.data?.message ||
                    "Login failed"
                );
            } else {
                alert("Cannot connect to server");
            }

        } finally {
            setLoading(false);
        }
    }

    return (
        <section>
            <h1>Login</h1>

            <form onSubmit={handleSubmit}>

                <input
                    placeholder="Enter Your Email"
                    type="email"
                    name="email"
                    value={user.email}
                    onChange={handleChange}
                />

                <br />

                <input
                    placeholder="Enter Your Password"
                    type="password"
                    name="password"
                    value={user.password}
                    onChange={handleChange}
                />

                <br />

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

            </form>
        </section>
    );
}

export default LoginComponent;