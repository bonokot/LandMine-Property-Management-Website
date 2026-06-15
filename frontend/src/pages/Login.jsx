import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiLock } from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    Email: "",
    Password: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.Email.trim()) {
      return "Email address is required.";
    }

    if (!formData.Password) {
      return "Password is required.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      Email: formData.Email.trim(),
      Password: formData.Password,
    };

    try {
      setIsSubmitting(true);

      const user = await login(payload);

      const userType = user.UserType || user.userType;

      if (userType === "Seller") {
        navigate("/seller/dashboard");
      } else if (userType === "Admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/buyer/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <section className="auth-page">
        <div className="container auth-container auth-container-login">
          <div className="auth-visual">
            <div className="auth-visual-content">
              <p className="section-label">Welcome Back</p>
              <h1>Login to your LandMine account</h1>
              <p>
                Access your saved properties, manage your listings, or continue
                browsing approved properties across South Africa.
              </p>
            </div>
          </div>

          <div className="auth-card auth-card-login">
            <div className="auth-card-header">
              <h2>Login</h2>
              <p>Enter your credentials to continue.</p>
            </div>

            {error && <div className="auth-alert auth-alert-error">{error}</div>}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="Email">Email Address</label>
                <div className="auth-input-wrapper">
                  <FiMail />
                  <input
                    id="Email"
                    type="email"
                    name="Email"
                    value={formData.Email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="Password">Password</label>
                <div className="auth-input-wrapper">
                  <FiLock />
                  <input
                    id="Password"
                    type="password"
                    name="Password"
                    value={formData.Password}
                    onChange={handleChange}
                    placeholder="Enter password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Logging In..." : "Login"}
              </button>
            </form>

            <p className="auth-switch-text">
              Do not have an account? <Link to="/register">Register here</Link>
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}