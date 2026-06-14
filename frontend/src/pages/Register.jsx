import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiMail, FiPhone, FiLock } from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";
import { registerUser } from "../api/authApi";

import "../styles/auth.css";

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    FirstName: "",
    Surname: "",
    Email: "",
    PhoneNumber: "",
    Password: "",
    ConfirmPassword: "",
    UserType: "Buyer",
  });

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.FirstName.trim()) {
      return "First name is required.";
    }

    if (!formData.Surname.trim()) {
      return "Surname is required.";
    }

    if (!formData.Email.trim()) {
      return "Email is required.";
    }

    if (!formData.PhoneNumber.trim()) {
      return "Phone number is required.";
    }

    if (!formData.Password) {
      return "Password is required.";
    }

    if (formData.Password.length < 6) {
      return "Password must be at least 6 characters long.";
    }

    if (formData.Password !== formData.ConfirmPassword) {
      return "Passwords do not match.";
    }

    if (!["Buyer", "Seller"].includes(formData.UserType)) {
      return "Please select either Buyer or Seller.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      FirstName: formData.FirstName.trim(),
      Surname: formData.Surname.trim(),
      Email: formData.Email.trim(),
      PhoneNumber: formData.PhoneNumber.trim(),
      Password: formData.Password,
      UserType: formData.UserType,
    };

    try {
      setIsSubmitting(true);

      await registerUser(payload);

      setSuccessMessage("Account created successfully. Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <section className="auth-page">
        <div className="container auth-container">
          <div className="auth-visual">
            <div className="auth-visual-content">
              <p className="section-label">Join LandMine</p>
              <h1>Create your property account</h1>
              <p>
                Register as a buyer to save and enquire about properties, or as
                a seller to upload and manage property listings.
              </p>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-card-header">
              <h2>Create Account</h2>
              <p>Register as a buyer or seller.</p>
            </div>

            {error && <div className="auth-alert auth-alert-error">{error}</div>}

            {successMessage && (
              <div className="auth-alert auth-alert-success">
                {successMessage}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-role-selector">
                <label
                  className={
                    formData.UserType === "Buyer"
                      ? "auth-role-option active"
                      : "auth-role-option"
                  }
                >
                  <input
                    type="radio"
                    name="UserType"
                    value="Buyer"
                    checked={formData.UserType === "Buyer"}
                    onChange={handleChange}
                  />
                  <span>Buyer</span>
                </label>

                <label
                  className={
                    formData.UserType === "Seller"
                      ? "auth-role-option active"
                      : "auth-role-option"
                  }
                >
                  <input
                    type="radio"
                    name="UserType"
                    value="Seller"
                    checked={formData.UserType === "Seller"}
                    onChange={handleChange}
                  />
                  <span>Seller</span>
                </label>
              </div>

              <div className="auth-form-row">
                <div className="auth-field">
                  <label htmlFor="FirstName">First Name</label>
                  <div className="auth-input-wrapper">
                    <FiUser />
                    <input
                      id="FirstName"
                      type="text"
                      name="FirstName"
                      value={formData.FirstName}
                      onChange={handleChange}
                      placeholder="Enter first name"
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="Surname">Surname</label>
                  <div className="auth-input-wrapper">
                    <FiUser />
                    <input
                      id="Surname"
                      type="text"
                      name="Surname"
                      value={formData.Surname}
                      onChange={handleChange}
                      placeholder="Enter surname"
                    />
                  </div>
                </div>
              </div>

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
                <label htmlFor="PhoneNumber">Phone Number</label>
                <div className="auth-input-wrapper">
                  <FiPhone />
                  <input
                    id="PhoneNumber"
                    type="tel"
                    name="PhoneNumber"
                    value={formData.PhoneNumber}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div className="auth-form-row">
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
                      placeholder="Create password"
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="ConfirmPassword">Confirm Password</label>
                  <div className="auth-input-wrapper">
                    <FiLock />
                    <input
                      id="ConfirmPassword"
                      type="password"
                      name="ConfirmPassword"
                      value={formData.ConfirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm password"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="auth-switch-text">
              Already have an account? <Link to="/login">Login here</Link>
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}