import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FiArrowLeft, FiMapPin, FiMail, FiPhone, FiHome } from "react-icons/fi";
import { MdBed, MdBathtub, MdDirectionsCar } from "react-icons/md";

import MainLayout from "../layouts/MainLayout";
import { getListingById } from "../api/listingApi";
import { formatRand } from "../utilities/formatCurrency";
import PropertyMap from "../components/maps/PropertyMap";
import { getImageUrl } from "../utilities/getImageUrl";
import { getSaveStatus, saveProperty, unsaveProperty } from "../api/listingApi";
import { useAuth } from "../context/AuthContext";
import { sendInquiry } from "../api/inquiryApi";

import "../styles/property-details.css";

export default function PropertyDetails() {
  const { id } = useParams();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const {
    data: listing,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["listing-details", id],
    queryFn: () => getListingById(id),
    enabled: Boolean(id),
  });

  const queryClient = useQueryClient();
  const { authUser, isLoggedIn } = useAuth();

  const userType = authUser?.UserType || authUser?.userType;
  const isBuyer = isLoggedIn && userType === "Buyer";

  const { data: saveStatus } = useQuery({
    queryKey: ["save-status", id],
    queryFn: () => getSaveStatus(id),
    enabled: Boolean(id) && isBuyer,
  });

  const saveMutation = useMutation({
    mutationFn: () => saveProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["save-status", id]);
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: () => unsaveProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["save-status", id]);
    },
  });

  const isSaved = saveStatus?.saved;

  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquiryError, setInquiryError] = useState("");
  const [inquirySuccess, setInquirySuccess] = useState("");

  const inquiryMutation = useMutation({
    mutationFn: () => sendInquiry(id, inquiryMessage),
    onSuccess: () => {
      setInquirySuccess("Inquiry sent successfully.");
      setInquiryError("");
      setInquiryMessage("");
    },
    onError: (err) => {
      setInquiryError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not send inquiry."
      );
      setInquirySuccess("");
    },
  });

  const handleInquirySubmit = (event) => {
    event.preventDefault();

    setInquiryError("");
    setInquirySuccess("");

    if (!inquiryMessage.trim()) {
      setInquiryError("Please enter a message.");
      return;
    }

    if (inquiryMessage.trim().length < 10) {
      setInquiryError("Your message must be at least 10 characters long.");
      return;
    }

    inquiryMutation.mutate();
  };

  if (isLoading) {
    return (
      <MainLayout>
        <section className="property-details-page">
          <div className="container">
            <div className="details-skeleton-main" />
          </div>
        </section>
      </MainLayout>
    );
  }

  if (isError) {
    return (
      <MainLayout>
        <section className="property-details-page">
          <div className="container">
            <div className="details-message details-error">
              <h2>Could not load property</h2>
              <p>{error.message}</p>
              <Link to="/listings">Back to listings</Link>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  if (!listing) {
    return (
      <MainLayout>
        <section className="property-details-page">
          <div className="container">
            <div className="details-message">
              <h2>Property not found</h2>
              <p>This listing may no longer be available.</p>
              <Link to="/listings">Back to listings</Link>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  const media = listing.Media || listing.media || [];
  const amenities = listing.Amenities || listing.amenities || [];

  const activeImage = getImageUrl(
    media[activeImageIndex]?.Url ||
      media[activeImageIndex]?.url ||
      listing.PrimaryImage
  );

  const title = listing.Title || listing.title || "Untitled Property";
  const price = listing.Price || listing.price;
  const address = listing.Address || listing.address || "Address unavailable";
  const description = listing.Description || listing.description || "";
  const propertyType =
    listing.PropertyType || listing.propertyType || "Property";

  const bedrooms = listing.NumBedrooms ?? listing.numBedrooms ?? 0;
  const bathrooms = listing.NumBathrooms ?? listing.numBathrooms ?? 0;
  const parkings =
    listing.NumParkings ??
    listing.numParkings ??
    listing.NumParking ??
    listing.numParking ??
    0;

  const sellerName = `${listing.FirstName || ""} ${
    listing.Surname || ""
  }`.trim();

  const agencyName = listing.AgencyName || listing.agencyName;
  const agencyContact = listing.ContactInfo || listing.contactInfo;

  return (
    <MainLayout>
      <section className="property-details-page">
        <div className="container">
          <Link to="/listings" className="details-back-link">
            <FiArrowLeft />
            Back to listings
          </Link>

          <div className="details-layout">
            <div className="details-main">
              <div className="details-gallery">
                <div className="details-main-image">
                  <img src={activeImage} alt={title} />
                </div>

                {media.length > 1 && (
                  <div className="details-thumbnails">
                    {media.map((item, index) => {
                      const imageUrl = getImageUrl(item.Url || item.url);

                      return (
                        <button
                          key={item.MediaID || index}
                          type="button"
                          className={
                            index === activeImageIndex
                              ? "details-thumbnail active"
                              : "details-thumbnail"
                          }
                          onClick={() => setActiveImageIndex(index)}
                        >
                          <img src={imageUrl} alt={`${title} ${index + 1}`} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="details-content-card">
                <div className="details-title-row">
                  <div>
                    <p className="details-type">{propertyType}</p>
                    <h1>{title}</h1>
                  </div>

                  <p className="details-price">{formatRand(price)}</p>
                </div>

                {isBuyer && (
                  <button
                    type="button"
                    className={isSaved ? "save-property-btn saved" : "save-property-btn"}
                    disabled={saveMutation.isPending || unsaveMutation.isPending}
                    onClick={() => {
                      if (isSaved) {
                        unsaveMutation.mutate();
                      } else {
                        saveMutation.mutate();
                      }
                    }}
                  >
                    {saveMutation.isPending || unsaveMutation.isPending
                      ? "Please wait..."
                      : isSaved
                      ? "Saved"
                      : "Save Property"}
                  </button>
                )}

                <div className="details-address">
                  <FiMapPin />
                  <span>{address}</span>
                </div>

                <div className="details-features">
                  <span>
                    <MdBed />
                    {bedrooms} Bedrooms
                  </span>

                  <span>
                    <MdBathtub />
                    {bathrooms} Bathrooms
                  </span>

                  <span>
                    <MdDirectionsCar />
                    {parkings} Parking
                  </span>

                  <span>
                    <FiHome />
                    {propertyType}
                  </span>
                </div>

                <div className="details-section">
                  <h2>Description</h2>
                  <p>{description}</p>
                </div>

                <div className="details-section">
                  <h2>Amenities</h2>

                  {amenities.length > 0 ? (
                    <div className="amenities-list">
                      {amenities.map((amenity) => (
                        <span key={amenity.AmenityID || amenity.Name}>
                          {amenity.Name || amenity.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p>No amenities listed for this property.</p>
                  )}
                </div>

                <div className="details-section">
                  <h2>Map View</h2>
                  <PropertyMap
                    latitude={listing.Latitude || listing.latitude}
                    longitude={listing.Longitude || listing.longitude}
                    title={title}
                  />
                </div>
              </div>
            </div>

            <aside className="details-sidebar">
              <div className="contact-card">
                <h2>Contact Seller</h2>

                <div className="seller-info">
                  <div className="seller-avatar">
                    {(listing.FirstName || "S").charAt(0)}
                  </div>

                  <div>
                    <h3>{sellerName || "Seller"}</h3>
                    <p>{agencyName || "Independent Seller"}</p>
                  </div>
                </div>

                <div className="contact-detail">
                  <FiMail />
                  <span>{listing.Email || "Email unavailable"}</span>
                </div>

                <div className="contact-detail">
                  <FiPhone />
                  <span>{listing.PhoneNumber || "Phone unavailable"}</span>
                </div>

                {agencyName && (
                  <div className="agency-box">
                    <h3>Agency</h3>
                    <p>{agencyName}</p>
                    {agencyContact && <span>{agencyContact}</span>}
                  </div>
                )}

                <div className="inquiry-box">
                  <h3>Send Inquiry</h3>

                  {isBuyer ? (
                    <>
                      <p>
                        Send a message to the seller about this property. They will be able
                        to view your inquiry from their dashboard.
                      </p>

                      {inquiryError && (
                        <div className="inquiry-alert inquiry-alert-error">
                          {inquiryError}
                        </div>
                      )}

                      {inquirySuccess && (
                        <div className="inquiry-alert inquiry-alert-success">
                          {inquirySuccess}
                        </div>
                      )}

                      <form onSubmit={handleInquirySubmit}>
                        <textarea
                          value={inquiryMessage}
                          onChange={(event) => setInquiryMessage(event.target.value)}
                          placeholder="Example: Hi, I am interested in this property. Is it still available for viewing?"
                          rows="5"
                        />

                        <button
                          type="submit"
                          className="contact-primary-btn"
                          disabled={inquiryMutation.isPending}
                        >
                          {inquiryMutation.isPending ? "Sending..." : "Send Inquiry"}
                        </button>
                      </form>
                    </>
                  ) : (
                    <p className="buyer-only-message">
                      Log in as a buyer to send an inquiry about this property.
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}