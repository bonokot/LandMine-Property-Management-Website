import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import { createListing, getAmenities } from "../api/listingApi";
import { geocodeAddress } from "../utilities/geocodeAddress";

import "../styles/create-listing.css";

const propertyTypes = [
  "House",
  "Apartment",
  "Townhouse",
  "Vacant Land",
  "Commercial",
];

const listingTiers = [
  {
    TierID: 1,
    name: "Basic",
    description: "Standard listing visibility.",
  },
  {
    TierID: 2,
    name: "Standard",
    description: "Improved listing visibility.",
  },
  {
    TierID: 3,
    name: "Premium",
    description: "Featured listing placement.",
  },
];

export default function CreateListing() {
  const navigate = useNavigate();
  

  const [formData, setFormData] = useState({
    Title: "",
    Description: "",
    Price: "",
    Address: "",
    Latitude: "",
    Longitude: "",
    PropertyType: "House",
    NumBedrooms: "",
    NumBathrooms: "",
    NumParkings: "",
    TierID: "1",
    Amenities: [],
  });

  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const handleGetCoordinates = async () => {
    setError("");
    setSuccessMessage("");

    if (!formData.Address.trim()) {
        setError("Please enter an address before finding the location.");
        return;
    }

    try {
        setIsGeocoding(true);

        const result = await geocodeAddress(formData.Address);

        setFormData((currentData) => ({
        ...currentData,
        Address: result.formattedAddress,
        Latitude: String(result.latitude),
        Longitude: String(result.longitude),
        }));

        setSuccessMessage("Location found successfully. Coordinates have been filled in.");
    } catch (err) {
        setError(err.message || "Could not find coordinates for this address.");
    } finally {
        setIsGeocoding(false);
    }
    };

  const { data: amenities = [], isLoading: isLoadingAmenities } = useQuery({
    queryKey: ["amenities"],
    queryFn: getAmenities,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleAmenityChange = (event) => {
    const { value, checked } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      Amenities: checked
        ? [...currentData.Amenities, value]
        : currentData.Amenities.filter((id) => id !== value),
    }));
  };

  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    setImages(selectedFiles);
  };

  const validateForm = () => {
    if (!formData.Title.trim()) return "Listing title is required.";
    if (!formData.Description.trim()) return "Description is required.";
    if (!formData.Price || Number(formData.Price) <= 0) {
      return "Please enter a valid price.";
    }
    if (!formData.Address.trim()) return "Address is required.";
    if (!formData.PropertyType) return "Property type is required.";
    if (!formData.NumBedrooms && formData.PropertyType !== "Vacant Land") {
      return "Number of bedrooms is required.";
    }
    if (!formData.NumBathrooms && formData.PropertyType !== "Vacant Land") {
      return "Number of bathrooms is required.";
    }
    if (!formData.NumParkings) return "Number of parking spaces is required.";
    if (!formData.TierID) return "Please select a listing tier.";
    if (images.length === 0) return "Please upload at least one image.";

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

    const payload = new FormData();

    payload.append("Title", formData.Title.trim());
    payload.append("Description", formData.Description.trim());
    payload.append("Price", formData.Price);
    payload.append("Address", formData.Address.trim());
    payload.append("PropertyType", formData.PropertyType);
    payload.append("NumBedrooms", formData.NumBedrooms || 0);
    payload.append("NumBathrooms", formData.NumBathrooms || 0);
    payload.append("NumParkings", formData.NumParkings || 0);
    payload.append("TierID", formData.TierID);

    if (formData.Latitude) {
      payload.append("Latitude", formData.Latitude);
    }

    if (formData.Longitude) {
      payload.append("Longitude", formData.Longitude);
    }

    payload.append("Amenities", JSON.stringify(formData.Amenities));

    images.forEach((image) => {
      payload.append("media", image);
    });

    try {
      setIsSubmitting(true);

      await createListing(payload);

      setSuccessMessage(
        "Listing submitted successfully. It will appear once approved by an admin."
      );

      setTimeout(() => {
        navigate("/seller/dashboard");
      }, 1400);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not create listing. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <section className="create-listing-page">
        <div className="container">
          <div className="create-listing-header">
            <p className="section-label">Seller</p>
            <h1>Create Property Listing</h1>
            <p>
              Upload your property details. Your listing will be submitted for
              admin approval before appearing publicly.
            </p>
          </div>

          <form className="create-listing-form" onSubmit={handleSubmit}>
            {error && <div className="listing-alert listing-alert-error">{error}</div>}

            {successMessage && (
              <div className="listing-alert listing-alert-success">
                {successMessage}
              </div>
            )}

            <div className="listing-form-card">
              <h2>Basic Details</h2>

              <div className="listing-field">
                <label htmlFor="Title">Listing Title</label>
                <input
                  id="Title"
                  name="Title"
                  type="text"
                  value={formData.Title}
                  onChange={handleChange}
                  placeholder="e.g. Modern Apartment in Sandton"
                />
              </div>

              <div className="listing-field">
                <label htmlFor="Description">Description</label>
                <textarea
                  id="Description"
                  name="Description"
                  value={formData.Description}
                  onChange={handleChange}
                  placeholder="Describe the property..."
                  rows="6"
                />
              </div>

              <div className="listing-form-row">
                <div className="listing-field">
                  <label htmlFor="Price">Price</label>
                  <input
                    id="Price"
                    name="Price"
                    type="number"
                    value={formData.Price}
                    onChange={handleChange}
                    placeholder="e.g. 1500000"
                  />
                </div>

                <div className="listing-field">
                  <label htmlFor="PropertyType">Property Type</label>
                  <select
                    id="PropertyType"
                    name="PropertyType"
                    value={formData.PropertyType}
                    onChange={handleChange}
                  >
                    {propertyTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="listing-form-card">
                <h2>Location</h2>

                <div className="listing-field">
                    <label htmlFor="Address">Address</label>
                    <input
                    id="Address"
                    name="Address"
                    type="text"
                    value={formData.Address}
                    onChange={handleChange}
                    placeholder="e.g. Sandton City, Sandton, South Africa"
                    />
                </div>

                <button
                    type="button"
                    className="geocode-btn"
                    onClick={handleGetCoordinates}
                    disabled={isGeocoding}
                >
                    {/*<span className="geocode-btn-icon">📍</span>*/}
                    {isGeocoding ? "Finding Location..." : "Find Location on Map"}
                </button>

                <p className="listing-help-text important-help-text">
                    Click “Find Location on Map” after entering the address. This will
                    automatically fill in the coordinates used for the property map.
                </p>

                <div className="listing-form-row">
                    <div className="listing-field">
                    <label htmlFor="Latitude">Latitude</label>
                    <input
                        id="Latitude"
                        name="Latitude"
                        type="text"
                        value={formData.Latitude}
                        readOnly
                        placeholder="Filled automatically"
                        className="readonly-coordinate-input"
                    />
                    </div>

                    <div className="listing-field">
                    <label htmlFor="Longitude">Longitude</label>
                    <input
                        id="Longitude"
                        name="Longitude"
                        type="text"
                        value={formData.Longitude}
                        readOnly
                        placeholder="Filled automatically"
                        className="readonly-coordinate-input"
                    />
                    </div>
                </div>
            </div>

            <div className="listing-form-card">
              <h2>Property Features</h2>

              <div className="listing-form-row three-columns">
                <div className="listing-field">
                  <label htmlFor="NumBedrooms">Bedrooms</label>
                  <input
                    id="NumBedrooms"
                    name="NumBedrooms"
                    type="number"
                    min="0"
                    value={formData.NumBedrooms}
                    onChange={handleChange}
                  />
                </div>

                <div className="listing-field">
                  <label htmlFor="NumBathrooms">Bathrooms</label>
                  <input
                    id="NumBathrooms"
                    name="NumBathrooms"
                    type="number"
                    min="0"
                    value={formData.NumBathrooms}
                    onChange={handleChange}
                  />
                </div>

                <div className="listing-field">
                  <label htmlFor="NumParkings">Parking Spaces</label>
                  <input
                    id="NumParkings"
                    name="NumParkings"
                    type="number"
                    min="0"
                    value={formData.NumParkings}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="listing-form-card">
              <h2>Listing Tier</h2>

              <div className="tier-options">
                {listingTiers.map((tier) => (
                  <label
                    key={tier.TierID}
                    className={
                      String(formData.TierID) === String(tier.TierID)
                        ? "tier-option active"
                        : "tier-option"
                    }
                  >
                    <input
                      type="radio"
                      name="TierID"
                      value={tier.TierID}
                      checked={String(formData.TierID) === String(tier.TierID)}
                      onChange={handleChange}
                    />

                    <span>{tier.name}</span>
                    <small>{tier.description}</small>
                  </label>
                ))}
              </div>
            </div>

            <div className="listing-form-card">
              <h2>Amenities</h2>

              {isLoadingAmenities && <p>Loading amenities...</p>}

              {!isLoadingAmenities && amenities.length > 0 && (
                <div className="listing-amenities-grid">
                  {amenities.map((amenity) => {
                    const amenityId = String(amenity.AmenityID);

                    return (
                      <label key={amenity.AmenityID} className="listing-amenity">
                        <input
                          type="checkbox"
                          value={amenityId}
                          checked={formData.Amenities.includes(amenityId)}
                          onChange={handleAmenityChange}
                        />
                        <span>{amenity.Name}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="listing-form-card">
              <h2>Images</h2>

              <div className="listing-field">
                <label htmlFor="media">Upload Property Images</label>
                <input
                  id="media"
                  name="media"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                />
              </div>

              {images.length > 0 && (
                <div className="image-preview-grid">
                  {images.map((image, index) => (
                    <div key={`${image.name}-${index}`} className="image-preview">
                      <img src={URL.createObjectURL(image)} alt={image.name} />
                      {index === 0 && <span>Primary</span>}
                    </div>
                  ))}
                </div>
              )}

              <p className="listing-help-text">
                The first image will be treated as the primary listing image.
              </p>
            </div>

            <div className="listing-submit-row">
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting Listing..." : "Submit for Approval"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </MainLayout>
  );
}