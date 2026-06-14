import { Link } from "react-router-dom";
import { FaHome, FaBuilding, FaCity, FaWarehouse } from "react-icons/fa";
import { MdLandscape } from "react-icons/md";
import "../../styles/property-types.css";

const propertyTypes = [
  {
    title: "Houses",
    description: "Find spacious family homes across South Africa.",
    icon: FaHome,
    path: "/listings?propertyType=House",
  },
  {
    title: "Apartments",
    description: "Browse modern apartments in prime locations.",
    icon: FaBuilding,
    path: "/listings?propertyType=Apartment",
  },
  {
    title: "Townhouses",
    description: "Discover secure and convenient townhouse living.",
    icon: FaCity,
    path: "/listings?propertyType=Townhouse",
  },
  {
    title: "Vacant Land",
    description: "Explore land opportunities for building or investment.",
    icon: MdLandscape,
    path: "/listings?propertyType=Vacant%20Land",
  },
  {
    title: "Commercial",
    description: "View spaces for offices, retail and business use.",
    icon: FaWarehouse,
    path: "/listings?propertyType=Commercial",
  },
];

export default function PropertyTypes() {
  return (
    <section className="property-types-section">
      <div className="container">
        <div className="property-types-header">
          <p className="section-label">Browse</p>
          <h2 className="section-title">Browse by Property Type</h2>
          <p className="section-description">
            Start your search by choosing the type of property that best fits
            your lifestyle, goals or investment plans.
          </p>
        </div>

        <div className="property-types-grid">
          {propertyTypes.map((type) => {
            const Icon = type.icon;

            return (
              <Link key={type.title} to={type.path} className="property-type-card">
                <div className="property-type-icon">
                  <Icon />
                </div>

                <h3>{type.title}</h3>
                <p>{type.description}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}