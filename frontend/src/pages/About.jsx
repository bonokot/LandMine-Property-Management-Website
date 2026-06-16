import { Link } from "react-router-dom";
import {
  FiCheckCircle,
  FiHome,
  FiMapPin,
  FiShield,
  FiStar,
  FiUsers,
} from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";

import "../styles/about.css";

export default function About() {
  return (
    <MainLayout>
      <section className="about-page">
        <div className="container">
          <div className="about-hero">
            <p className="section-label">About LandMine</p>

            <h1>
              Helping you find property goldmines, not property landmines.
            </h1>

            <p>
              LandMine is a property listing platform designed to make buying,
              selling and browsing property simpler, safer and more transparent.
              The name may be playful, but the goal is serious: helping users
              avoid hidden surprises and discover homes worth exploring.
            </p>

            <div className="about-hero-actions">
              <Link to="/listings" className="about-primary-btn">
                Browse Properties
              </Link>

              <Link to="/contact" className="about-secondary-btn">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="about-story-card">
            <div>
              <p className="about-small-label">Our Story</p>
              <h2>Why LandMine?</h2>
            </div>

            <p>
              Searching for property can sometimes feel risky. A listing may
              look good at first glance, but the important details are often
              buried: unclear pricing, missing amenities, weak descriptions,
              limited photos or unverified information. LandMine was built to
              reduce that uncertainty by giving buyers clear listing details and
              giving sellers a structured way to present their properties.
            </p>

            <p>
              In other words, we help you spot the gems and avoid the traps.
            </p>
          </div>

          <div className="about-values-grid">
            <div className="about-value-card">
              <span>
                <FiShield />
              </span>
              <h3>Reviewed Listings</h3>
              <p>
                Listings go through an admin approval process before appearing
                publicly, helping keep the platform more reliable.
              </p>
            </div>

            <div className="about-value-card">
              <span>
                <FiMapPin />
              </span>
              <h3>Location-Aware Search</h3>
              <p>
                Users can search by area and view property locations more
                clearly using map-based information.
              </p>
            </div>

            <div className="about-value-card">
              <span>
                <FiHome />
              </span>
              <h3>Detailed Property Info</h3>
              <p>
                Bedrooms, bathrooms, parking, amenities, pricing and images are
                organised to help buyers compare properties with confidence.
              </p>
            </div>

            <div className="about-value-card">
              <span>
                <FiUsers />
              </span>
              <h3>Buyer and Seller Friendly</h3>
              <p>
                Buyers can save and compare properties, while sellers can manage
                listings, payments and inquiries from one dashboard.
              </p>
            </div>
          </div>

          <div className="about-mission-section">
            <div className="about-mission-copy">
              <p className="about-small-label">Our Mission</p>

              <h2>Making property discovery clearer and less stressful.</h2>

              <p>
                LandMine exists to bring more structure to the property search
                experience. Whether someone is browsing casually, comparing
                options or preparing to contact a seller, the platform is built
                to make the next step feel easier.
              </p>

              <ul>
                <li>
                  <FiCheckCircle />
                  Clear listing details before buyers make contact.
                </li>

                <li>
                  <FiCheckCircle />
                  Seller tools for uploading, updating and managing properties.
                </li>

                <li>
                  <FiCheckCircle />
                  Admin review to help protect listing quality.
                </li>
              </ul>
            </div>

            <div className="about-highlight-box">
              <FiStar />
              <h3>The LandMine Promise</h3>
              <p>
                We aim to make property browsing feel less like a gamble and
                more like a guided search for the right opportunity.
              </p>
            </div>
          </div>

          <div className="about-cta">
            <div>
              <h2>Ready to uncover your next property opportunity?</h2>
              <p>
                Start browsing approved listings and find a place that fits your
                lifestyle, budget and location.
              </p>
            </div>

            <Link to="/listings">Explore Listings</Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}