
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Cookies from "js-cookie";
import api from "../api";
import "./login.css";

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
        password,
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
        errorMessage ===
          "No active account found with the given credentials"
          ? "Invalid username or password. Please try again."
          : errorMessage || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Left Fashion Panel */}
        <div className="login-fashion-panel">
          <div className="fashion-overlay"></div>

          <div className="fashion-panel-content">
            <Link to="/products" className="fashion-brand">
              <span className="brand-hanger">♧</span>
              <span>Urban Threads</span>
            </Link>

            <div className="fashion-message">
              <span className="fashion-small-text">YOUR STYLE. YOUR STORY.</span>

              <h1>
                Style.
                <br />
                Shop.
                <br />
                Repeat.
              </h1>

              <div className="fashion-underline"></div>

              <p>
                Discover the latest trends, exclusive designer collections
                and styles that express who you are.
              </p>
            </div>

            <div className="fashion-benefits">
              <div className="benefit-item">
                <span>✧</span>
                <p>Latest Trends</p>
              </div>

              <div className="benefit-item">
                <span>♡</span>
                <p>Unique Styles</p>
              </div>

              <div className="benefit-item">
                <span>◇</span>
                <p>Exclusive Designs</p>
              </div>
            </div>

            <div className="fashion-footer">
              DRESS YOUR WAY. FEEL YOUR BEST.
            </div>
          </div>
        </div>

        {/* Right Login Panel */}
        <div className="login-form-panel">
          <div className="login-form-content">

            <Link to="/products" className="login-brand">
              <span className="login-brand-icon">♧</span>
              <span>
                Urban <strong>Threads</strong>
              </span>
            </Link>

            <div className="login-heading">
              <h2>Welcome Back!</h2>
              <p>Sign in to continue your shopping journey.</p>
            </div>

            <form onSubmit={handleLogin} className="login-form">

              <div className="login-input-group">
                <label htmlFor="username">
                  <span className="input-icon">♙</span>
                  Username
                </label>

                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>

              <div className="login-input-group">
                <label htmlFor="password">
                  <span className="input-icon">♙</span>
                  Password
                </label>

                <div className="password-input-wrapper">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {message && (
                <div
                  className={`login-message ${error ? "login-error" : "login-success"}`}
                  role="alert"
                >
                  <span>{error ? "!" : "✓"}</span>
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="login-spinner"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In <span className="login-arrow">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="login-divider">
              <span></span>
              <p>WELCOME TO YOUR STYLE JOURNEY</p>
              <span></span>
            </div>

            <div className="login-register">
              <p>Don't have an account?</p>
              <Link to="/register">Create an account</Link>
            </div>

            <p className="login-bottom-note">
              By signing in, you agree to shop with style.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
