
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../api";
import "./register.css";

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
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  const passwordStrength = () => {
    const password = formData.password;
    if (!password) return 0;

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return Math.min(score, 4);
  };

  const strength = passwordStrength();

  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];

  const passwordsMatch =
    confirmPassword.length > 0 &&
    formData.password === confirmPassword;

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
      const response = await api.post("/api/users/register/", {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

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

  return (
    <div className="register-page">

      <div className="register-container">

        {/* Header */}
        <header className="register-header">
          <Link to="/products" className="register-brand">
            <span className="register-brand-icon">♧</span>
            <span>
              Urban <strong>Threads</strong>
            </span>
          </Link>

          <div className="register-header-login">
            <span>Already have an account?</span>
            <Link to="/login">Login</Link>
          </div>
        </header>

        <div className="register-main">

          {/* Registration Form */}
          <section className="register-form-section">

            <div className="register-title">
              <span className="register-eyebrow">
                JOIN OUR COMMUNITY
              </span>

              <h1>Create Your Account</h1>

              <p>
                Join Urban Threads and start your style journey.
              </p>
            </div>

            <form onSubmit={handleRegister} className="register-form">

              {/* Username */}
              <div className="register-field">
                <label htmlFor="register-username">
                  <span>♙</span> Username <b>*</b>
                </label>

                <div className="register-input-wrapper">
                  <input
                    id="register-username"
                    type="text"
                    name="username"
                    placeholder="Enter username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    autoComplete="username"
                    minLength={3}
                  />

                  {formData.username.trim().length >= 3 && (
                    <span className="register-valid-icon">✓</span>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="register-field">
                <label htmlFor="register-email">
                  <span>✉</span> Email Address
                </label>

                <div className="register-input-wrapper">
                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />

                  {formData.email &&
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && (
                      <span className="register-valid-icon">✓</span>
                    )}
                </div>
              </div>

              {/* Password */}
              <div className="register-field">
                <label htmlFor="register-password">
                  <span>♙</span> Password <b>*</b>
                </label>

                <div className="register-input-wrapper">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    className="register-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {formData.password && (
                  <div className="password-strength">
                    <div className="strength-bars">
                      {[1, 2, 3, 4].map((level) => (
                        <span
                          key={level}
                          className={
                            level <= strength
                              ? `strength-active strength-${strength}`
                              : ""
                          }
                        />
                      ))}
                    </div>

                    <span className={`strength-label strength-text-${strength}`}>
                      {strengthLabels[strength]}
                    </span>
                  </div>
                )}

                <small className="register-hint">
                  Use at least 6 characters for your password.
                </small>
              </div>

              {/* Confirm Password */}
              <div className="register-field">
                <label htmlFor="register-confirm-password">
                  <span>♙</span> Confirm Password <b>*</b>
                </label>

                <div className="register-input-wrapper">
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setMessage("");
                    }}
                    required
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    className="register-eye-btn"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {confirmPassword && (
                  <div
                    className={
                      passwordsMatch
                        ? "password-match match-success"
                        : "password-match match-error"
                    }
                  >
                    {passwordsMatch
                      ? "✓ Passwords match"
                      : "✕ Passwords do not match"}
                  </div>
                )}
              </div>

              {/* Feedback */}
              {message && (
                <div
                  className={`register-message ${
                    error ? "register-error" : "register-success"
                  }`}
                  role="alert"
                >
                  <span>{error ? "!" : "✓"}</span>
                  {message}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="register-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="register-spinner"></span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account <span>→</span>
                  </>
                )}
              </button>

              <p className="register-terms">
                By creating an account, you agree to shop with Urban Threads.
              </p>

            </form>

            {!error && message && (
              <button
                type="button"
                className="register-login-success-btn"
                onClick={() => navigate("/login")}
              >
                Go to Login →
              </button>
            )}

            <div className="register-mobile-login">
              Already have an account? <Link to="/login">Login</Link>
            </div>

          </section>

          {/* Right Fashion Showcase */}
          <aside className="register-showcase">

            <div className="showcase-image"></div>

            <div className="showcase-content">
              <span className="showcase-eyebrow">
                THE URBAN THREADS EXPERIENCE
              </span>

              <h2>
                Style that feels
                <br />
                <span>like you.</span>
              </h2>

              <p className="showcase-description">
                Discover thoughtfully selected styles, timeless
                essentials and exclusive collections.
              </p>

              <div className="showcase-features">

                <div className="showcase-feature">
                  <div className="feature-icon">◇</div>
                  <div>
                    <strong>Exclusive Collections</strong>
                    <p>Explore unique and trending styles.</p>
                  </div>
                </div>

                <div className="showcase-feature">
                  <div className="feature-icon">♧</div>
                  <div>
                    <strong>Easy Shopping</strong>
                    <p>Find your favourites in one place.</p>
                  </div>
                </div>

                <div className="showcase-feature">
                  <div className="feature-icon">♡</div>
                  <div>
                    <strong>Your Style, Your Way</strong>
                    <p>Build a wardrobe that feels personal.</p>
                  </div>
                </div>

              </div>

              <div className="showcase-bottom">
                URBAN THREADS · FIND YOUR STYLE
              </div>
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}

export default Register;
