
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Cookies from "js-cookie";
import api from "../api";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError(false);

    try {
      const response = await api.post("/api/users/login/", {
        username: username.trim(),
        password: password,
      });

      Cookies.set("access", response.data.access, { expires: 1 });
      Cookies.set("refresh", response.data.refresh, { expires: 30 });

      const profileResponse = await api.get("/api/users/profile/");
      const userType = profileResponse.data.user_type;

      if (userType === "seller") {
        navigate("/seller/dashboard");
      } else {
        navigate("/products");
      }

    } catch (err) {
      Cookies.remove("access");
      Cookies.remove("refresh");

      setError(true);

      const errorMessage = err.response?.data?.detail;

      setMessage(
        errorMessage === "No active account found with the given credentials"
          ? "Invalid username or password. Please try again."
          : errorMessage || "Login failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "70px auto",
        padding: "30px",
        border: "1px solid #ddd",
        borderRadius: "12px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
        backgroundColor: "white",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
        Welcome Back!
      </h2>

      <p style={{ textAlign: "center", color: "#666" }}>
        Login to your Urban Threads account
      </p>

      <form onSubmit={handleLogin}>
        <label>Username</label>

        <input
          type="text"
          placeholder="Enter your username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          style={{
            display: "block",
            width: "100%",
            boxSizing: "border-box",
            padding: "12px",
            margin: "8px 0 20px",
            border: "1px solid #ccc",
            borderRadius: "6px",
          }}
        />

        <label>Password</label>

        <div
          style={{
            display: "flex",
            marginTop: "8px",
            marginBottom: "20px",
          }}
        >
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            style={{
              flex: 1,
              minWidth: 0,
              padding: "12px",
              border: "1px solid #ccc",
              borderRadius: "6px 0 0 6px",
            }}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              padding: "0 12px",
              border: "1px solid #ccc",
              borderLeft: "none",
              borderRadius: "0 6px 6px 0",
              cursor: "pointer",
            }}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "13px",
            backgroundColor: "#222",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {message && (
        <p
          style={{
            textAlign: "center",
            marginTop: "15px",
            color: error ? "red" : "green",
          }}
        >
          {message}
        </p>
      )}

      <p style={{ textAlign: "center", marginTop: "20px" }}>
        Don't have an account?{" "}
        <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}

export default Login;
