import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import { registerAdmin } from "../api/adminApi";

import "../styles/register-admin.css";

export default function RegisterAdmin() {
  const [formData, setFormData] = useState({
    FirstName: "",
    Surname: "",
    Email: "",
    PhoneNumber: "",
    Password: "",
    ConfirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const registerMutation = useMutation({
    mutationFn: registerAdmin,
    onSuccess: (data) => {
      setMessage(data.message || "Admin registered successfully.");
      setErrorMessage("");

      setFormData({
        FirstName: "",
        Surname: "",
        Email: "",
        PhoneNumber: "",
        Password: "",
        ConfirmPassword: "",
      });
    },
    onError: (error) => {
      setMessage("");
      setErrorMessage(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Could not register admin."
      );
    },
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.FirstName.trim()) return "First name is required.";
    if (!formData.Surname.trim()) return "Surname is required.";
    if (!formData.Email.trim()) return "Email is required.";
    if (!formData.Password) return "Password is required.";

    if (formData.Password.length < 6) {
      return "Password must be at least 6 characters.";
    }

    if (formData.Password !== formData.ConfirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setMessage("");
      setErrorMessage(validationError);
      return;
    }

    registerMutation.mutate({
      FirstName: formData.FirstName,
      Surname: formData.Surname,
      Email: formData.Email,
      PhoneNumber: formData.PhoneNumber,
      Password: formData.Password,
    });
  };

  return (
    <MainLayout>
      <section className="register-admin-page">
        <div className="container">
          <div className="register-admin-header">
            <div>
              <p className="section-label">Admin Management</p>
              <h1>Register New Admin</h1>
              <p>
                Create a new administrator account for trusted platform
                management users.
              </p>
            </div>

            <Link to="/admin/dashboard" className="back-admin-btn">
              Back to Dashboard
            </Link>
          </div>

          <div className="register-admin-layout">
            <aside className="register-admin-info">
              <h2>Before creating an admin</h2>

              <p>
                Admin accounts can approve listings, reject listings and manage
                system settings. Only create accounts for trusted users.
              </p>

              <div className="admin-permission-list">
                <span>Review property listings</span>
                <span>Approve or reject submissions</span>
                <span>Manage listing tiers</span>
                <span>Access admin dashboard tools</span>
              </div>
            </aside>

            <form className="register-admin-form" onSubmit={handleSubmit}>
              {message && (
                <div className="register-admin-alert success">{message}</div>
              )}

              {errorMessage && (
                <div className="register-admin-alert error">
                  {errorMessage}
                </div>
              )}

              <div className="register-admin-grid">
                <div className="form-group">
                  <label htmlFor="FirstName">First Name</label>
                  <input
                    id="FirstName"
                    name="FirstName"
                    value={formData.FirstName}
                    onChange={handleChange}
                    placeholder="e.g. Thabo"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="Surname">Surname</label>
                  <input
                    id="Surname"
                    name="Surname"
                    value={formData.Surname}
                    onChange={handleChange}
                    placeholder="e.g. Mokoena"
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="Email">Email</label>
                  <input
                    id="Email"
                    name="Email"
                    type="email"
                    value={formData.Email}
                    onChange={handleChange}
                    placeholder="admin@example.com"
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="PhoneNumber">Phone Number</label>
                  <input
                    id="PhoneNumber"
                    name="PhoneNumber"
                    value={formData.PhoneNumber}
                    onChange={handleChange}
                    placeholder="e.g. 071 234 5678"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="Password">Password</label>
                  <input
                    id="Password"
                    name="Password"
                    type="password"
                    value={formData.Password}
                    onChange={handleChange}
                    placeholder="Create password"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="ConfirmPassword">Confirm Password</label>
                  <input
                    id="ConfirmPassword"
                    name="ConfirmPassword"
                    type="password"
                    value={formData.ConfirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                  />
                </div>
              </div>

              <div className="register-admin-actions">
                <Link to="/admin/dashboard" className="cancel-admin-btn">
                  Cancel
                </Link>

                <button type="submit" disabled={registerMutation.isPending}>
                  {registerMutation.isPending
                    ? "Registering..."
                    : "Register Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}