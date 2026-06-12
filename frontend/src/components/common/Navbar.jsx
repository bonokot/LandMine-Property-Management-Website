import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "text-[#5B4E41] font-semibold"
      : "text-gray-700 hover:text-[#5B4E41] transition";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="text-3xl font-bold text-[#5B4E41]">
            LandMine
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/listings" className={navLinkClass}>
              Properties
            </NavLink>

            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>

            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/login"
              className="text-[#5B4E41] font-medium hover:text-[#8B7057]"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="bg-[#5B4E41] text-white px-5 py-2 rounded-lg hover:bg-[#4a3f34] transition"
            >
              Sign Up
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-3xl text-[#5B4E41]"
            aria-label="Toggle menu"
          >
            {isOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 shadow-lg">
          <div className="px-6 py-5 flex flex-col gap-5">
            <NavLink
              to="/"
              className={navLinkClass}
              onClick={() => setIsOpen(false)}
            >
              Home
            </NavLink>

            <NavLink
              to="/listings"
              className={navLinkClass}
              onClick={() => setIsOpen(false)}
            >
              Properties
            </NavLink>

            <NavLink
              to="/about"
              className={navLinkClass}
              onClick={() => setIsOpen(false)}
            >
              About
            </NavLink>

            <NavLink
              to="/contact"
              className={navLinkClass}
              onClick={() => setIsOpen(false)}
            >
              Contact
            </NavLink>

            <div className="pt-4 border-t border-gray-200 flex flex-col gap-3">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="text-[#5B4E41] font-medium"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="bg-[#5B4E41] text-white text-center px-5 py-3 rounded-lg hover:bg-[#4a3f34] transition"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}