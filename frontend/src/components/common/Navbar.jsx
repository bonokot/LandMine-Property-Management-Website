import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FiMenu, FiX, FiUser, FiChevronDown } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import "../../styles/navbar.css";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { authUser, isLoggedIn, isLoggingOut, logout } = useAuth();
  const userType = authUser?.UserType || authUser?.userType;

  const displayName =
  authUser?.FirstName ||
  authUser?.firstName ||
  authUser?.Name ||
  authUser?.name ||
  authUser?.Email ||
  authUser?.email ||
  "User";

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          LandMine
        </Link>

        <div className="navbar-links">
          <NavLink to="/" className="navbar-link">
            Home
          </NavLink>

          <NavLink to="/listings" className="navbar-link">
            Properties
          </NavLink>

          <NavLink to="/about" className="navbar-link">
            About
          </NavLink>

          <NavLink to="/contact" className="navbar-link">
            Contact
          </NavLink>
        </div>

        <div className="navbar-actions">
          {isLoggedIn ? (
            <div className="profile-menu-wrapper">
              <button
                type="button"
                className="profile-menu-button"
                onClick={() => setIsProfileOpen((current) => !current)}
              >
                <span className="profile-avatar">
                  <FiUser />
                </span>

                <span className="profile-name">{displayName}</span>

                <FiChevronDown
                  className={isProfileOpen ? "profile-chevron open" : "profile-chevron"}
                />
              </button>

              {isProfileOpen && (
                <div className="profile-dropdown">
                  {userType === "Seller" && (
                    <>
                      <Link
                        to="/seller/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        Dashboard
                      </Link>

                      <Link
                        to="/seller/listings/representation"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        List Property
                      </Link>
                    </>
                  )}

                  {userType === "Admin" && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      Dashboard
                    </Link>
                  )}

                  {userType === "Buyer" && (
                    <Link
                      to="/buyer/dashboard"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      logout();

                      setTimeout(() => {
                        setIsProfileOpen(false);
                      }, 900);
                    }}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? (
                      <span className="logout-loading">
                        <span className="logout-spinner"></span>
                        Logging out
                      </span>
                    ) : (
                      "Logout"
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="navbar-login">
                Login
              </Link>

              <Link to="/register" className="navbar-register">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setIsOpen((current) => !current)}
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {isOpen && (
        <div className="mobile-menu">
          <NavLink to="/" className="mobile-link" onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/listings" className="mobile-link" onClick={closeMenu}>
            Properties
          </NavLink>

          <NavLink to="/about" className="mobile-link" onClick={closeMenu}>
            About
          </NavLink>

          <NavLink to="/contact" className="mobile-link" onClick={closeMenu}>
            Contact
          </NavLink>

          <div className="mobile-actions">
            {isLoggedIn ? (
              <div className="mobile-profile-box">
                <div className="mobile-profile-header">
                  <span className="profile-avatar">
                    <FiUser />
                  </span>

                  <div>
                    <strong>{displayName}</strong>
                    <span>{userType}</span>
                  </div>
                </div>

                {userType === "Seller" && (
                  <>
                    <Link
                      to="/seller/dashboard"
                      className="mobile-profile-link"
                      onClick={closeMenu}
                    >
                      Dashboard
                    </Link>

                    <Link
                      to="/seller/listings/representation"
                      className="mobile-profile-link"
                      onClick={closeMenu}
                    >
                      List Property
                    </Link>
                  </>
                )}

                {userType === "Admin" && (
                  <Link
                    to="/admin/dashboard"
                    className="mobile-profile-link"
                    onClick={closeMenu}
                  >
                    Dashboard
                  </Link>
                )}

                {userType === "Buyer" && (
                  <Link
                    to="/buyer/dashboard"
                    className="mobile-profile-link"
                    onClick={closeMenu}
                  >
                    Dashboard
                  </Link>
                )}

                <button
                  type="button"
                  className="mobile-profile-logout"
                  disabled={isLoggingOut}
                  onClick={() => {
                    logout();

                    setTimeout(() => {
                      closeMenu();
                    }, 900);
                  }}
                >
                  {isLoggingOut ? (
                    <span className="logout-loading">
                      <span className="logout-spinner"></span>
                      Logging out
                    </span>
                  ) : (
                    "Logout"
                  )}
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="mobile-login" onClick={closeMenu}>
                  Login
                </Link>

                <Link to="/register" className="mobile-register" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}