import { useState } from "react";
import {
  FiClock,
  FiMail,
  FiMapPin,
  FiMessageCircle,
  FiPhone,
  FiSend,
} from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";

import "../styles/contact.css";

export default function Contact() {
  const [formData, setFormData] = useState({
    FullName: "",
    Email: "",
    Subject: "",
    Message: "",
  });

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!formData.FullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!formData.Email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!formData.Subject.trim()) {
      setErrorMessage("Please enter a subject.");
      return;
    }

    if (!formData.Message.trim()) {
      setErrorMessage("Please enter your message.");
      return;
    }

    setSuccessMessage(
      "Thanks for reaching out. Your message has been captured for testing purposes."
    );

    setFormData({
      FullName: "",
      Email: "",
      Subject: "",
      Message: "",
    });
  };

  return (
    <MainLayout>
      <section className="contact-page">
        <div className="container">
          <div className="contact-header">
            <p className="section-label">Contact LandMine</p>

            <h1>Need help navigating the property field?</h1>

            <p>
              Whether you are looking for a listing, managing a property or
              trying to avoid the usual property search landmines, we are here
              to help.
            </p>
          </div>

          <div className="contact-layout">
            <div className="contact-info-panel">
              <div className="contact-info-intro">
                <p className="contact-small-label">Get in Touch</p>
                <h2>Let’s clear the path.</h2>
                <p>
                  Send us a message and we will help you with platform queries,
                  listing support or general LandMine questions.
                </p>
              </div>

              <div className="contact-info-list">
                <div className="contact-info-item">
                  <span>
                    <FiMapPin />
                  </span>
                  <div>
                    <h3>Location</h3>
                    <p>Johannesburg, South Africa</p>
                  </div>
                </div>

                <div className="contact-info-item">
                  <span>
                    <FiMail />
                  </span>
                  <div>
                    <h3>Email</h3>
                    <p>support@landmine.co.za</p>
                  </div>
                </div>

                <div className="contact-info-item">
                  <span>
                    <FiPhone />
                  </span>
                  <div>
                    <h3>Phone</h3>
                    <p>+27 11 000 0000</p>
                  </div>
                </div>

                <div className="contact-info-item">
                  <span>
                    <FiClock />
                  </span>
                  <div>
                    <h3>Support Hours</h3>
                    <p>Monday to Friday, 08:00 - 17:00</p>
                  </div>
                </div>
              </div>
            </div>

            <form className="contact-form-card" onSubmit={handleSubmit}>
              <div className="contact-form-heading">
                <span>
                  <FiMessageCircle />
                </span>

                <div>
                  <h2>Send a Message</h2>
                  <p>
                    Tell us what you need help with and we will point you in the
                    right direction.
                  </p>
                </div>
              </div>

              {successMessage && (
                <div className="contact-alert success">{successMessage}</div>
              )}

              {errorMessage && (
                <div className="contact-alert error">{errorMessage}</div>
              )}

              <div className="contact-form-grid">
                <div className="contact-form-group">
                  <label htmlFor="FullName">Full Name</label>
                  <input
                    id="FullName"
                    name="FullName"
                    value={formData.FullName}
                    onChange={handleChange}
                    placeholder="Your full name"
                  />
                </div>

                <div className="contact-form-group">
                  <label htmlFor="Email">Email Address</label>
                  <input
                    id="Email"
                    name="Email"
                    type="email"
                    value={formData.Email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="contact-form-group full-width">
                  <label htmlFor="Subject">Subject</label>
                  <input
                    id="Subject"
                    name="Subject"
                    value={formData.Subject}
                    onChange={handleChange}
                    placeholder="What is this about?"
                  />
                </div>

                <div className="contact-form-group full-width">
                  <label htmlFor="Message">Message</label>
                  <textarea
                    id="Message"
                    name="Message"
                    rows="7"
                    value={formData.Message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                  />
                </div>
              </div>

              <button type="submit" className="contact-submit-btn">
                <FiSend />
                Send Message
              </button>
            </form>
          </div>

          <div className="contact-note-card">
            <h2>Looking for a property?</h2>
            <p>
              The quickest way to get started is to browse approved listings,
              compare options and contact sellers directly from the property
              details page.
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}