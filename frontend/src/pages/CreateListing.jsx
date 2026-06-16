import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import { createListing, getAmenities } from "../api/listingApi";
import { geocodeAddress } from "../utilities/geocodeAddress";
import GoogleAddressAutocomplete from "../components/maps/GoogleAddressAutocomplete";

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
  const [representation, setRepresentation] = useState(null);
  const [step, setStep] = useState("form");
  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => {
    const storedRepresentation = sessionStorage.getItem(
      "landmine_listing_representation"
    );

    if (!storedRepresentation) {
      navigate("/seller/listings/representation");
      return;
    }

    try {
      setRepresentation(JSON.parse(storedRepresentation));
    } catch {
      sessionStorage.removeItem("landmine_listing_representation");
      navigate("/seller/listings/representation");
    }
  }, [navigate]);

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
    const selectedFiles = Array.from(event.target.files);

    if (!selectedFiles.length) return;

    const updatedImages = [...images, ...selectedFiles].slice(0, 10);

    setImages(updatedImages);

    const previews = updatedImages.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setImagePreviews(previews);

    event.target.value = "";
  };

  const removeImage = (indexToRemove) => {
    const updatedImages = images.filter((_, index) => index !== indexToRemove);

    setImages(updatedImages);

    const updatedPreviews = updatedImages.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setImagePreviews(updatedPreviews);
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

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!images.length) {
      setError("Please upload at least one property image.");
      return;
    }

    setStep("summary");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmUpload = async () => {
    setError("");
    setSuccessMessage("");

    const storedRepresentation = sessionStorage.getItem(
      "landmine_listing_representation"
    );

    if (!storedRepresentation) {
      setError("Please choose whether to list independently or with an agency.");
      navigate("/seller/listings/representation");
      return;
    }

    let selectedRepresentation;

    try {
      selectedRepresentation = JSON.parse(storedRepresentation);
    } catch {
      setError("Listing representation could not be read. Please select it again.");
      sessionStorage.removeItem("landmine_listing_representation");
      navigate("/seller/listings/representation");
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
    payload.append("AgencyID", selectedRepresentation.AgencyID || "");
    payload.append("Amenities", JSON.stringify(formData.Amenities));

    if (formData.Latitude) {
      payload.append("Latitude", formData.Latitude);
    }

    if (formData.Longitude) {
      payload.append("Longitude", formData.Longitude);
    }

    images.forEach((image) => {
      payload.append("media", image);
    });

    try {
      setIsSubmitting(true);

      await createListing(payload);

      sessionStorage.removeItem("landmine_listing_representation");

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

  const goBackToRepresentation = () => {
    navigate("/seller/listings/representation");
  };

  const cancelUploadProcess = () => {
    sessionStorage.removeItem("landmine_listing_representation");
    navigate("/seller/dashboard");
  };

  const goBackToForm = () => {
    setStep("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (step === "summary") {
    return (
      <MainLayout>
        <section className="create-listing-page">
          <div className="container">
            <div className="create-listing-header">
              <p className="section-label">Review Listing</p>
              <h1>Confirm your property listing</h1>
              <p>
                Please review your listing details before submitting it for admin
                approval.
              </p>
            </div>

            {error && (
              <div className="listing-alert listing-alert-error">{error}</div>
            )}

            <div className="listing-summary-layout">
              <div className="listing-summary-card">
                <h2>{formData.Title}</h2>

                <p className="summary-price">
                  R {Number(formData.Price).toLocaleString()}
                </p>

                <p>{formData.Address}</p>

                <div className="summary-meta">
                  <span>{formData.PropertyType}</span>
                  <span>{formData.NumBedrooms || 0} Bedrooms</span>
                  <span>{formData.NumBathrooms || 0} Bathrooms</span>
                  <span>{formData.NumParkings || 0} Parking</span>
                </div>

                <div className="summary-section">
                  <h3>Description</h3>
                  <p>{formData.Description}</p>
                </div>

                <div className="summary-section">
                  <h3>Location Coordinates</h3>
                  <p>
                    Latitude: {formData.Latitude || "Not provided"} <br />
                    Longitude: {formData.Longitude || "Not provided"}
                  </p>
                </div>

                <div className="summary-section">
                  <h3>Listing Representation</h3>

                  {representation?.listingMethod === "agency" ? (
                    <p>
                      Listing with agency:{" "}
                      <strong>
                        {representation.agency?.Name || "Selected agency"}
                      </strong>
                    </p>
                  ) : (
                    <p>Listing independently</p>
                  )}
                </div>
              </div>

              <div className="listing-summary-card">
                <h2>Uploaded Images</h2>

                <div className="summary-image-grid">
                  {imagePreviews.map((image, index) => (
                    <div
                      key={`${image.name}-${index}`}
                      className="summary-image-card"
                    >
                      <img src={image.url} alt={image.name} />
                      {index === 0 && <span>Primary</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="create-listing-actions">
              <button
                type="button"
                className="secondary-listing-btn"
                onClick={goBackToForm}
              >
                Back to Edit
              </button>

              <button
                type="button"
                className="danger-listing-btn"
                onClick={cancelUploadProcess}
              >
                Cancel
              </button>

              <button
                type="button"
                className="primary-listing-btn"
                onClick={confirmUpload}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Confirm Upload"}
              </button>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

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

            {representation && (
              <div className="listing-alert listing-alert-info">
                {representation.listingMethod === "agency" ? (
                  <>
                    Listing with agency:{" "}
                    <strong>{representation.agency?.Name || "Selected agency"}</strong>
                  </>
                ) : (
                  <>Listing independently</>
                )}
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
                    <GoogleAddressAutocomplete
                      id="Address"
                      name="Address"
                      value={formData.Address}
                      placeholder="Start typing the property address"
                      onChange={(value) => {
                        setFormData((currentData) => ({
                          ...currentData,
                          Address: value,
                        }));
                      }}
                      onPlaceSelected={({ address, latitude, longitude }) => {
                        setFormData((currentData) => ({
                          ...currentData,
                          Address: address,
                          Latitude: String(latitude),
                          Longitude: String(longitude),
                        }));
                      }}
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
                  Start typing an address and select one of the Google suggestions to
                  automatically fill in the coordinates. If you type the address manually, click
                  “Find Location on Map”.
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

              {imagePreviews.length > 0 && (
                <div className="uploaded-image-grid">
                  {imagePreviews.map((image, index) => (
                    <div key={`${image.name}-${index}`} className="uploaded-image-card">
                      <img src={image.url} alt={image.name} />

                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => removeImage(index)}
                      >
                        Remove
                      </button>

                      {index === 0 && <span className="primary-image-badge">Primary</span>}
                    </div>
                  ))}
                </div>
              )}

              <p className="listing-help-text">
                The first image will be treated as the primary listing image.
              </p>
            </div>

            <div className="create-listing-actions">
              <button
                type="button"
                className="secondary-listing-btn"
                onClick={goBackToRepresentation}
              >
                Back
              </button>

              <button
                type="button"
                className="danger-listing-btn"
                onClick={cancelUploadProcess}
              >
                Cancel
              </button>

              <button type="submit" className="primary-listing-btn">
                Review Listing
              </button>
            </div>
          </form>
        </div>
      </section>
    </MainLayout>
  );
}