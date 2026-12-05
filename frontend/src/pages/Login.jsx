
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api";
import "../Auth.css";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await loginUser({ email, password });

            if (!data.user?.id) {
                throw new Error("User details were not returned by the server.");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("userId", data.user.id);

            navigate("/");
        } catch (err) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">

                <Link to="/" className="auth-brand">
                    <span>⌂</span> staybnb
                </Link>

                <h1>Welcome back</h1>
                <p className="auth-subtitle">
                    Login to discover your next stay.
                </p>

                <form onSubmit={handleLogin}>

                    <label>Email address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="auth-switch">
                    Don't have an account?{" "}
                    <Link to="/register">Register</Link>
                </p>

                <Link to="/" className="auth-back">
                    ← Back to Staybnb
                </Link>

            </div>
        </div>
    );
}

export default Login;
