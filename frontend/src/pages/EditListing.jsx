import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import {
  getAmenities,
  getEditableListingById,
  updateListing,
} from "../api/listingApi";
import { getImageUrl } from "../utilities/getImageUrl";
import { geocodeAddress } from "../utilities/geocodeAddress";
import GoogleAddressAutocomplete from "../components/maps/GoogleAddressAutocomplete";

import "../styles/edit-listing.css";

const propertyTypes = [
  "House",
  "Apartment",
  "Townhouse",
  "Vacant Land",
  "Commercial",
];

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    Title: "",
    Description: "",
    Price: "",
    Address: "",
    PropertyType: "",
    NumBedrooms: "",
    NumBathrooms: "",
    NumParkings: "",
    Latitude: "",
    Longitude: "",
  });

  const [selectedAmenityIds, setSelectedAmenityIds] = useState([]);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaPreviews, setMediaPreviews] = useState([]);
  const [confirmImageReplacement, setConfirmImageReplacement] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [addressError, setAddressError] = useState("");
  const [addressSuccess, setAddressSuccess] = useState("");
  const [isFindingCoordinates, setIsFindingCoordinates] = useState(false);

  const {
    data: listing,
    isLoading: listingLoading,
    isError: listingError,
    error: listingErrorMessage,
  } = useQuery({
    queryKey: ["editable-listing", id],
    queryFn: () => getEditableListingById(id),
    enabled: Boolean(id),
  });

  const { data: amenities = [], isLoading: amenitiesLoading } = useQuery({
    queryKey: ["amenities"],
    queryFn: getAmenities,
  });

  const existingMedia = useMemo(() => {
    return listing?.Media || listing?.media || [];
  }, [listing]);

  const existingAmenities = useMemo(() => {
    return listing?.Amenities || listing?.amenities || [];
  }, [listing]);

  useEffect(() => {
    if (!listing) return;

    setForm({
      Title: listing.Title || "",
      Description: listing.Description || "",
      Price: listing.Price || "",
      Address: listing.Address || "",
      PropertyType: listing.PropertyType || "",
      NumBedrooms: listing.NumBedrooms ?? "",
      NumBathrooms: listing.NumBathrooms ?? "",
      NumParkings: listing.NumParkings ?? "",
      Latitude: listing.Latitude ?? "",
      Longitude: listing.Longitude ?? "",
    });

    const amenityIds = existingAmenities
      .map((amenity) => amenity.AmenityID || amenity.amenityId)
      .filter(Boolean)
      .map(Number);

    setSelectedAmenityIds(amenityIds);
  }, [listing, existingAmenities]);

  useEffect(() => {
    return () => {
      mediaPreviews.forEach((preview) => {
        URL.revokeObjectURL(preview.url);
      });
    };
  }, [mediaPreviews]);

  const updateMutation = useMutation({
    mutationFn: (payload) => updateListing(id, payload),
    onSuccess: () => {
      navigate("/seller/dashboard");
    },
    onError: (err) => {
      setErrorMessage(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not update listing."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddressChange = (value) => {
    setAddressError("");
    setAddressSuccess("");

    setForm((previous) => ({
      ...previous,
      Address: value,
      Latitude: "",
      Longitude: "",
    }));
  };

  const handlePlaceSelected = ({ address, latitude, longitude }) => {
    setAddressError("");
    setAddressSuccess("Address selected successfully. Coordinates have been updated.");

    setForm((previous) => ({
      ...previous,
      Address: address,
      Latitude: String(latitude),
      Longitude: String(longitude),
    }));
  };

  const handleFindCoordinates = async () => {
    try {
      setAddressError("");
      setAddressSuccess("");
      setIsFindingCoordinates(true);

      const result = await geocodeAddress(form.Address);

      setForm((previous) => ({
        ...previous,
        Address: result.formattedAddress,
        Latitude: String(result.latitude),
        Longitude: String(result.longitude),
      }));

      setAddressSuccess("Location found successfully. Coordinates have been updated.");
    } catch (error) {
      setAddressError(error.message || "Could not find coordinates for this address.");
    } finally {
      setIsFindingCoordinates(false);
    }
  };

  const handleAmenityToggle = (amenityId) => {
    setSelectedAmenityIds((previous) => {
      if (previous.includes(amenityId)) {
        return previous.filter((id) => id !== amenityId);
      }

      return [...previous, amenityId];
    });
  };

  const handleMediaChange = (event) => {
    const files = Array.from(event.target.files || []);

    mediaPreviews.forEach((preview) => {
      URL.revokeObjectURL(preview.url);
    });

    setMediaFiles(files);
    setConfirmImageReplacement(false);

    const previews = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setMediaPreviews(previews);
  };

  const validateForm = () => {
    if (!form.Title.trim()) return "Title is required.";
    if (!form.Description.trim()) return "Description is required.";

    if (!form.Price || Number(form.Price) <= 0) {
      return "Price must be greater than 0.";
    }

    if (!form.Address.trim()) return "Address is required.";
    if (!form.PropertyType) return "Property type is required.";

    if (Number(form.NumBedrooms) < 0) return "Bedrooms cannot be negative.";
    if (Number(form.NumBathrooms) < 0) return "Bathrooms cannot be negative.";
    if (Number(form.NumParkings) < 0) return "Parking spaces cannot be negative.";

    if (form.Latitude && Number.isNaN(Number(form.Latitude))) {
      return "Latitude must be a valid number.";
    }

    if (form.Longitude && Number.isNaN(Number(form.Longitude))) {
      return "Longitude must be a valid number.";
    }

    return "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setErrorMessage("");
    setAddressError("");

    const validationError = validateForm();

    if (validationError) {
      setErrorMessage(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (mediaFiles.length > 0 && !confirmImageReplacement) {
      setErrorMessage(
        "Please confirm that you understand the new images will replace all current listing images."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });

    selectedAmenityIds.forEach((amenityId) => {
      formData.append("Amenities", amenityId);
    });

    mediaFiles.forEach((file) => {
      formData.append("media", file);
    });

    updateMutation.mutate(formData);
  };

  if (listingLoading) {
    return (
      <MainLayout>
        <section className="edit-listing-page">
          <div className="container">
            <div className="edit-listing-message">
              <h2>Loading listing...</h2>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  if (listingError) {
    return (
      <MainLayout>
        <section className="edit-listing-page">
          <div className="container">
            <div className="edit-listing-message error">
              <h2>Could not load listing</h2>
              <p>
                {listingErrorMessage?.response?.data?.error ||
                  listingErrorMessage?.message ||
                  "Something went wrong while loading this listing."}
              </p>
              <Link to="/seller/dashboard">Back to Dashboard</Link>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <section className="edit-listing-page">
        <div className="container">
          <div className="edit-listing-header">
            <div>
              <p className="section-label">Edit Listing</p>
              <h1>Edit Property Listing</h1>
              <p>
                Update your property details. Once saved, the listing will be
                sent back for admin review.
              </p>
            </div>

            <Link to="/seller/dashboard" className="back-dashboard-btn">
              Back to Dashboard
            </Link>
          </div>

          {listing?.Status === "Approved" && (
            <div className="approved-edit-warning">
              <strong>Important:</strong>
              <p>
                Editing this approved listing will send it back to admin review
                and temporarily hide it from the public website.
              </p>
            </div>
          )}

          {listing?.Status === "Rejected" && listing?.RejectionReason && (
            <div className="edit-rejection-box">
              <h2>Admin Rejection Reason</h2>
              <p>{listing.RejectionReason}</p>
            </div>
          )}

          {errorMessage && (
            <div className="edit-listing-alert error">{errorMessage}</div>
          )}

          <form className="edit-listing-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="Title">Title</label>
                <input
                  id="Title"
                  name="Title"
                  value={form.Title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="Description">Description</label>
                <textarea
                  id="Description"
                  name="Description"
                  value={form.Description}
                  onChange={handleChange}
                  rows="6"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="Price">Price</label>
                <input
                  id="Price"
                  name="Price"
                  type="number"
                  min="1"
                  value={form.Price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="PropertyType">Property Type</label>
                <select
                  id="PropertyType"
                  name="PropertyType"
                  value={form.PropertyType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select type</option>
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="Address">Address</label>

                <GoogleAddressAutocomplete
                  id="Address"
                  name="Address"
                  value={form.Address}
                  placeholder="Start typing the property address"
                  onChange={handleAddressChange}
                  onPlaceSelected={handlePlaceSelected}
                />

                <button
                  type="button"
                  className="coordinate-btn"
                  onClick={handleFindCoordinates}
                  disabled={isFindingCoordinates}
                >
                  {isFindingCoordinates ? "Finding Location..." : "Find Location on Map"}
                </button>

                <p className="listing-help-text">
                  Select an address from the suggestions to automatically fill
                  coordinates, or type the address manually and click “Find
                  Location on Map”.
                </p>

                {addressSuccess && (
                  <p className="address-success-text">{addressSuccess}</p>
                )}

                {addressError && (
                  <p className="address-error-text">{addressError}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="NumBedrooms">Bedrooms</label>
                <input
                  id="NumBedrooms"
                  name="NumBedrooms"
                  type="number"
                  min="0"
                  value={form.NumBedrooms}
                  onChange={handleChange}
                  required
                  disabled={form.PropertyType === "Vacant Land"}
                />
              </div>

              <div className="form-group">
                <label htmlFor="NumBathrooms">Bathrooms</label>
                <input
                  id="NumBathrooms"
                  name="NumBathrooms"
                  type="number"
                  min="0"
                  value={form.NumBathrooms}
                  onChange={handleChange}
                  required
                  disabled={form.PropertyType === "Vacant Land"}
                />
              </div>

              <div className="form-group">
                <label htmlFor="NumParkings">Parking Spaces</label>
                <input
                  id="NumParkings"
                  name="NumParkings"
                  type="number"
                  min="0"
                  value={form.NumParkings}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="Latitude">Latitude</label>
                <input
                  id="Latitude"
                  name="Latitude"
                  type="text"
                  value={form.Latitude}
                  readOnly
                  placeholder="Filled automatically"
                  className="readonly-coordinate-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="Longitude">Longitude</label>
                <input
                  id="Longitude"
                  name="Longitude"
                  type="text"
                  value={form.Longitude}
                  readOnly
                  placeholder="Filled automatically"
                  className="readonly-coordinate-input"
                />
              </div>

              <div className="form-group full-width">
                <label>Amenities</label>

                {amenitiesLoading ? (
                  <p className="edit-listing-helper">Loading amenities...</p>
                ) : amenities.length === 0 ? (
                  <p className="edit-listing-helper">No amenities found.</p>
                ) : (
                  <div className="edit-amenities-grid">
                    {amenities.map((amenity) => {
                      const amenityId = Number(amenity.AmenityID);

                      return (
                        <label
                          key={amenity.AmenityID}
                          className={
                            selectedAmenityIds.includes(amenityId)
                              ? "edit-amenity-chip selected"
                              : "edit-amenity-chip"
                          }
                        >
                          <input
                            type="checkbox"
                            checked={selectedAmenityIds.includes(amenityId)}
                            onChange={() => handleAmenityToggle(amenityId)}
                          />
                          <span>{amenity.Name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="form-group full-width">
                <label>Current Images</label>

                {existingMedia.length > 0 ? (
                  <div className="edit-existing-media-grid">
                    {existingMedia.map((media, index) => (
                      <div
                        key={media.MediaID || media.Url || index}
                        className="edit-media-card"
                      >
                        <img
                          src={getImageUrl(media.Url || media.url)}
                          alt={`Property ${index + 1}`}
                        />

                        {media.IsPrimary ? (
                          <span className="edit-primary-badge">Primary</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="edit-listing-helper">
                    No existing images found.
                  </p>
                )}
              </div>

              <div className="form-group full-width">
                <label htmlFor="media">Replace Listing Images</label>

                <input
                  id="media"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleMediaChange}
                />

                <small>
                  Leave this empty if you want to keep the current listing images.
                </small>

                {mediaPreviews.length > 0 && (
                  <div className="image-replacement-warning">
                    <strong>Important:</strong>
                    <p>
                      The images below will replace all current listing images
                      once you save changes. This action cannot be undone.
                    </p>

                    <label className="confirm-replacement-check">
                      <input
                        type="checkbox"
                        checked={confirmImageReplacement}
                        onChange={(event) =>
                          setConfirmImageReplacement(event.target.checked)
                        }
                      />
                      <span>
                        I understand that these new images will replace all
                        current listing images.
                      </span>
                    </label>
                  </div>
                )}

                {mediaPreviews.length > 0 && (
                  <div className="edit-new-media-grid">
                    {mediaPreviews.map((preview, index) => (
                      <div
                        key={`${preview.name}-${index}`}
                        className="edit-media-card"
                      >
                        <img src={preview.url} alt={preview.name} />

                        {index === 0 && (
                          <span className="edit-primary-badge">Primary</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="edit-listing-actions">
              <Link to="/seller/dashboard" className="cancel-edit-btn">
                Cancel
              </Link>

              <button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending
                  ? "Updating..."
                  : mediaFiles.length > 0
                  ? "Save Changes & Replace Images"
                  : "Save Changes & Resubmit"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </MainLayout>
  );
}