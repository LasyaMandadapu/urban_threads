
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage("");
    setError(false);

    if (formData.password.length < 6) {
      setError(true);
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== confirmPassword) {
      setError(true);
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post(
        "/api/users/register/",
        {
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }
      );

      setMessage(
        response.data.message || "Account created successfully!"
      );

      setError(false);

      setFormData({
        username: "",
        email: "",
        password: "",
      });

      setConfirmPassword("");

    } catch (err) {
      const errors = err.response?.data;

      setError(true);

      setMessage(
        errors?.username?.[0] ||
        errors?.email?.[0] ||
        errors?.password?.[0] ||
        errors?.detail ||
        "Registration failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    marginTop: "8px",
    marginBottom: "20px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "15px",
  };

  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "60px auto",
        padding: "30px",
        border: "1px solid #ddd",
        borderRadius: "12px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
        backgroundColor: "white",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
        Create Account
      </h2>

      <p style={{ textAlign: "center", color: "#666" }}>
        Join Urban Threads today!
      </p>

      <form onSubmit={handleRegister}>
        <label>Username</label>

        <input
          type="text"
          name="username"
          placeholder="Enter username"
          value={formData.username}
          onChange={handleChange}
          required
          autoComplete="username"
          style={inputStyle}
        />

        <label>Email Address</label>

        <input
          type="email"
          name="email"
          placeholder="Enter email address"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          style={inputStyle}
        />

        <label>Password</label>

        <div style={{ display: "flex", marginTop: "8px", marginBottom: "20px" }}>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
            autoComplete="new-password"
            style={{
              ...inputStyle,
              flex: 1,
              minWidth: 0,
              margin: 0,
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

        <label>Confirm Password</label>

        <div style={{ display: "flex", marginTop: "8px", marginBottom: "20px" }}>
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            style={{
              ...inputStyle,
              flex: 1,
              minWidth: 0,
              margin: 0,
              borderRadius: "6px 0 0 6px",
            }}
          />

          <button
            type="button"
            onClick={() =>
              setShowConfirmPassword(!showConfirmPassword)
            }
            style={{
              padding: "0 12px",
              border: "1px solid #ccc",
              borderLeft: "none",
              borderRadius: "0 6px 6px 0",
              cursor: "pointer",
            }}
          >
            {showConfirmPassword ? "Hide" : "Show"}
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
          {loading ? "Creating Account..." : "Create Account"}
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

      {!error && message && (
        <p style={{ textAlign: "center" }}>
          <button
            onClick={() => navigate("/login")}
            style={{
              padding: "8px 16px",
              backgroundColor: "#222",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Go to Login
          </button>
        </p>
      )}

      <p style={{ textAlign: "center", marginTop: "20px" }}>
        Already have an account?{" "}
        <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

export default Register;
