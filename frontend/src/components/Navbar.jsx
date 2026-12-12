
import { Link, useNavigate, useLocation } from "react-router";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import api from "../api";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [userType, setUserType] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const accessToken = Cookies.get("access");

      if (!accessToken) {
        setIsLoggedIn(false);
        setUserType("");
        return;
      }

      try {
        const response = await api.get("/api/users/profile/");

        setIsLoggedIn(true);
        setUserType(response.data.user_type);
      } catch (error) {
        console.error("Unable to fetch user profile:", error);
        setIsLoggedIn(false);
        setUserType("");
      }
    };

    fetchUser();
  }, [location.pathname]);

  // Close mobile menu after navigation
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    const refreshToken = Cookies.get("refresh");

    try {
      if (refreshToken) {
        await api.post("/api/users/logout/", {
          refresh: refreshToken,
        });
      }
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      Cookies.remove("access");
      Cookies.remove("refresh");

      setIsLoggedIn(false);
      setUserType("");
      setMenuOpen(false);

      navigate("/login");
    }
  };

  return (
    <nav className="main-navbar">

      {/* Brand */}
      <Link to="/products" className="navbar-brand">
        <span className="brand-name">URBAN THREADS</span>
        <span className="brand-tagline">STYLE YOUR WAY</span>
      </Link>

      {/* Mobile Menu Button */}
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      {/* Navigation Links */}
      <div className={`navbar-links ${menuOpen ? "active" : ""}`}>

        <Link
          to="/products"
          className={location.pathname === "/products" ? "nav-link active-link" : "nav-link"}
        >
          Home
        </Link>

        <Link to="/products" className="nav-link">
          Shop
        </Link>

        {isLoggedIn ? (
          <>
            <Link to="/cart" className="nav-link">
              Cart
            </Link>

            {userType === "customer" && (
              <Link to="/my-orders" className="nav-link">
                My Orders
              </Link>
            )}

            {userType === "seller" && (
              <Link to="/seller/dashboard" className="nav-link">
                Seller Dashboard
              </Link>
            )}

            <button
              className="navbar-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">
              Login
            </Link>

            <Link to="/register" className="navbar-register">
              Register
            </Link>
          </>
        )}

      </div>
    </nav>
  );
}

export default Navbar;
