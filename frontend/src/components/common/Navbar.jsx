import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FiChevronDown, FiMenu, FiUser, FiX } from "react-icons/fi";

import { useAuth } from "../../context/AuthContext";
import { getCompareListingIds } from "../../utilities/compareStorage";

import "../../styles/navbar.css";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [compareCount, setCompareCount] = useState(0);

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

  useEffect(() => {
    const updateCompareCount = () => {
      setCompareCount(getCompareListingIds().length);
    };

    updateCompareCount();

    window.addEventListener("compare-updated", updateCompareCount);
    window.addEventListener("storage", updateCompareCount);

    return () => {
      window.removeEventListener("compare-updated", updateCompareCount);
      window.removeEventListener("storage", updateCompareCount);
    };
  }, []);

  const closeMenu = () => {
    setIsOpen(false);
  };

  const closeProfileMenu = () => {
    setIsProfileOpen(false);
  };

  const handleLogout = () => {
    logout();

    setTimeout(() => {
      closeMenu();
      closeProfileMenu();
    }, 900);
  };

  const getDesktopLinkClass = ({ isActive }) =>
    isActive ? "navbar-link active" : "navbar-link";

  const getCompareLinkClass = ({ isActive }) =>
    isActive
      ? "navbar-link navbar-compare-link active"
      : "navbar-link navbar-compare-link";

  const getMobileLinkClass = ({ isActive }) =>
    isActive ? "mobile-link active" : "mobile-link";

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          LandMine
        </Link>

        <div className="navbar-links">
          <NavLink to="/" className={getDesktopLinkClass}>
            Home
          </NavLink>

          <NavLink to="/listings" className={getDesktopLinkClass}>
            Properties
          </NavLink>

          <NavLink to="/about" className={getDesktopLinkClass}>
            About
          </NavLink>

          <NavLink to="/contact" className={getDesktopLinkClass}>
            Contact
          </NavLink>

          <NavLink to="/compare" className={getCompareLinkClass}>
            Compare
            {compareCount > 0 && (
              <span className="navbar-compare-count">{compareCount}</span>
            )}
          </NavLink>
        </div>

        <div className="navbar-actions">
          {isLoggedIn ? (
            <div className="profile-menu-wrapper">
              <button
                type="button"
                className="profile-menu-button"
                onClick={() => setIsProfileOpen((current) => !current)}
                aria-label="Open profile menu"
              >
                <span className="profile-avatar">
                  <FiUser />
                </span>

                <span className="profile-name">{displayName}</span>

                <FiChevronDown
                  className={
                    isProfileOpen
                      ? "profile-chevron open"
                      : "profile-chevron"
                  }
                />
              </button>

              {isProfileOpen && (
                <div className="profile-dropdown">
                  {userType === "Seller" && (
                    <>
                      <Link
                        to="/seller/dashboard"
                        onClick={closeProfileMenu}
                      >
                        Dashboard
                      </Link>

                      <Link
                        to="/seller/listings/create"
                        onClick={closeProfileMenu}
                      >
                        Upload Listing
                      </Link>
                    </>
                  )}

                  {userType === "Admin" && (
                    <>
                      <Link
                        to="/admin/dashboard"
                        onClick={closeProfileMenu}
                      >
                        Dashboard
                      </Link>

                      <Link
                        to="/admin/settings"
                        onClick={closeProfileMenu}
                      >
                        System Settings
                      </Link>
                    </>
                  )}

                  {userType === "Buyer" && (
                    <Link to="/buyer/dashboard" onClick={closeProfileMenu}>
                      Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? (
                      <span className="logout-loading">
                        <span className="logout-spinner" />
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
              <Link to="/login" className="navbar-auth-link">
                Login
              </Link>

              <Link to="/register" className="navbar-auth-button">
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
          <NavLink to="/" className={getMobileLinkClass} onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink
            to="/listings"
            className={getMobileLinkClass}
            onClick={closeMenu}
          >
            Properties
          </NavLink>

          <NavLink
            to="/about"
            className={getMobileLinkClass}
            onClick={closeMenu}
          >
            About
          </NavLink>

          <NavLink
            to="/contact"
            className={getMobileLinkClass}
            onClick={closeMenu}
          >
            Contact
          </NavLink>

          <NavLink
            to="/compare"
            className={getMobileLinkClass}
            onClick={closeMenu}
          >
            Compare
            {compareCount > 0 && (
              <span className="mobile-compare-count">{compareCount}</span>
            )}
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
                      to="/seller/listings/create"
                      className="mobile-profile-link"
                      onClick={closeMenu}
                    >
                      Upload Listing
                    </Link>
                  </>
                )}

                {userType === "Admin" && (
                  <>
                    <Link
                      to="/admin/dashboard"
                      className="mobile-profile-link"
                      onClick={closeMenu}
                    >
                      Dashboard
                    </Link>

                    <Link
                      to="/admin/settings"
                      className="mobile-profile-link"
                      onClick={closeMenu}
                    >
                      System Settings
                    </Link>
                  </>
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
                  onClick={handleLogout}
                >
                  {isLoggingOut ? (
                    <span className="logout-loading">
                      <span className="logout-spinner" />
                      Logging out
                    </span>
                  ) : (
                    "Logout"
                  )}
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="mobile-auth-link"
                  onClick={closeMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="mobile-auth-button"
                  onClick={closeMenu}
                >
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