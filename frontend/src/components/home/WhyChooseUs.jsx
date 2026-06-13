import { FaShieldAlt, FaSearchLocation, FaRegHandshake } from "react-icons/fa";
import { MdVerified, MdOutlinePayments } from "react-icons/md";
import "../../styles/why-choose-us.css";

const benefits = [
  {
    title: "Verified Listings",
    description:
      "Listings go through an approval process before appearing publicly on LandMine.",
    icon: MdVerified,
  },
  {
    title: "Smart Property Search",
    description:
      "Search by location, price range, bedrooms, bathrooms and amenities.",
    icon: FaSearchLocation,
  },
  {
    title: "Seller Exposure",
    description:
      "Premium listing tiers help sellers increase the visibility of their properties.",
    icon: FaRegHandshake,
  },
  {
    title: "Secure Listing Flow",
    description:
      "Admin approval and controlled listing statuses help keep the platform reliable.",
    icon: FaShieldAlt,
  },
  {
    title: "Simple Payments",
    description:
      "Sellers can easily manage listing payments from their dashboard.",
    icon: MdOutlinePayments,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="why-section">
      <div className="container why-container">
        <div className="why-content">
          <p className="section-label">Why LandMine</p>

          <h2 className="section-title">
            A modern property platform built for buyers and sellers.
          </h2>

          <p className="section-description">
            LandMine makes it easier for buyers to discover properties and for
            sellers to publish listings with clear approval, visibility and
            payment workflows.
          </p>
        </div>

        <div className="why-grid">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div key={benefit.title} className="why-card">
                <div className="why-icon">
                  <Icon />
                </div>

                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}