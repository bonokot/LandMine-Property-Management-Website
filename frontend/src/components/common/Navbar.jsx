import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import "../../styles/navbar.css";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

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
          <Link to="/login" className="navbar-login">
            Login
          </Link>

          <Link to="/register" className="navbar-register">
            Register
          </Link>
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
            <Link to="/login" className="mobile-login" onClick={closeMenu}>
              Login
            </Link>

            <Link to="/register" className="mobile-register" onClick={closeMenu}>
              Register
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}