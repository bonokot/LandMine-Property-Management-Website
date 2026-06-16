import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  FiArrowLeft,
  FiMapPin,
  FiMail,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import { MdBed, MdBathtub, MdDirectionsCar } from "react-icons/md";

import MainLayout from "../layouts/MainLayout";
import PropertyMap from "../components/maps/PropertyMap";
import {
  approveListing,
  getAdminListingReviewDetails,
  rejectListing,
} from "../api/adminApi";
import { formatRand } from "../utilities/formatCurrency";
import { getImageUrl } from "../utilities/getImageUrl";

import "../styles/admin-listing-review.css";

export default function AdminListingReview() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionError, setActionError] = useState("");

  const reviewChecklist = [
    "Images are clear and not blurry",
    "Images appear to represent the same property",
    "Images are appropriate and property-related",
    "Title is clear and relevant",
    "Description is detailed and not misleading",
    "Address is provided and map location appears reasonable",
    "Property type matches the listing details",
    "Bedrooms, bathrooms, and parking values look consistent",
    "Amenities selected are reasonable for the listing",
    "Seller or agency contact details are available",
  ];

  const {
    data: listing,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-listing-review", id],
    queryFn: () => getAdminListingReviewDetails(id),
    enabled: Boolean(id),
  });

  const approveMutation = useMutation({
    mutationFn: approveListing,
    onSuccess: () => {
      navigate("/admin/dashboard");
    },
    onError: (err) => {
      setActionError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not approve listing."
      );
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ listingId, reason }) => rejectListing(listingId, reason),
    onSuccess: () => {
      navigate("/admin/dashboard");
    },
    onError: (err) => {
      setActionError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not reject listing."
      );
    },
  });

  const handleRejectSubmit = (event) => {
    event.preventDefault();

    if (!rejectionReason.trim()) {
      setActionError("Please provide a rejection reason.");
      return;
    }

    rejectMutation.mutate({
      listingId: id,
      reason: rejectionReason.trim(),
    });
  };

  if (isLoading) {
    return (
      <MainLayout>
        <section className="admin-review-page">
          <div className="container">
            <div className="admin-review-skeleton" />
          </div>
        </section>
      </MainLayout>
    );
  }

  if (isError) {
    return (
      <MainLayout>
        <section className="admin-review-page">
          <div className="container">
            <div className="admin-review-message error">
              <h2>Could not load listing</h2>
              <p>
                {error?.response?.data?.error ||
                  error?.message ||
                  "Something went wrong while loading this listing."}
              </p>
              <Link to="/admin/dashboard">Back to dashboard</Link>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  const media = listing?.Media || [];
  const amenities = listing?.Amenities || [];

  const activeImage = getImageUrl(
    media[activeImageIndex]?.Url || listing?.PrimaryImage
  );

  const sellerName = `${listing?.FirstName || ""} ${
    listing?.Surname || ""
  }`.trim();

  const paymentStatus = listing?.PaymentStatus || "Not Paid";
  const paymentAmount = listing?.PaymentAmount || listing?.TierPrice || 0;

  return (
    <MainLayout>
      <section className="admin-review-page">
        <div className="container">
          <Link to="/admin/dashboard" className="admin-review-back">
            <FiArrowLeft />
            Back to dashboard
          </Link>

          {actionError && (
            <div className="admin-alert admin-alert-error">{actionError}</div>
          )}

          <div className="admin-review-header">
            <div>
              <p className="section-label">Admin Review</p>
              <h1>{listing.Title}</h1>
              <p>
                Review the complete listing details before approving or
                rejecting this submission.
              </p>
            </div>

            <span className="admin-review-status">{listing.Status}</span>
          </div>

          {listing.ResubmissionCount > 0 && (
            <div className="admin-review-resubmission-box">
              <h2>Resubmitted Listing</h2>
              <p>
                This listing was previously rejected and has been edited by the
                seller for another review.
              </p>

              {listing.LastRejectedReason && (
                <p>
                  <strong>Previous rejection reason:</strong>{" "}
                  {listing.LastRejectedReason}
                </p>
              )}
            </div>
          )}

          <div className="admin-review-layout">
            <main className="admin-review-main">
              <div className="admin-review-gallery">
                <div className="admin-review-main-image">
                  <img src={activeImage} alt={listing.Title} />
                </div>

                {media.length > 1 && (
                  <div className="admin-review-thumbnails">
                    {media.map((item, index) => (
                      <button
                        key={item.MediaID || index}
                        type="button"
                        className={
                          index === activeImageIndex
                            ? "admin-review-thumbnail active"
                            : "admin-review-thumbnail"
                        }
                        onClick={() => setActiveImageIndex(index)}
                      >
                        <img
                          src={getImageUrl(item.Url || item.url)}
                          alt={`Listing thumbnail ${index + 1}`}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin-review-card">
                <div className="admin-review-title-row">
                  <div>
                    <span>{listing.PropertyType}</span>
                    <h2>{listing.Title}</h2>
                  </div>

                  <strong>{formatRand(listing.Price)}</strong>
                </div>

                <div className="admin-review-address">
                  <FiMapPin />
                  <span>{listing.Address}</span>
                </div>

                <div className="admin-review-features">
                  <span>
                    <MdBed />
                    {listing.NumBedrooms} Bedrooms
                  </span>

                  <span>
                    <MdBathtub />
                    {listing.NumBathrooms} Bathrooms
                  </span>

                  <span>
                    <MdDirectionsCar />
                    {listing.NumParkings} Parking
                  </span>
                </div>

                <div className="admin-review-section">
                  <h3>Description</h3>
                  <p>{listing.Description}</p>
                </div>

                <div className="admin-review-section">
                  <h3>Amenities</h3>

                  {amenities.length > 0 ? (
                    <div className="admin-review-amenities">
                      {amenities.map((amenity) => (
                        <span key={amenity.AmenityID}>{amenity.Name}</span>
                      ))}
                    </div>
                  ) : (
                    <p>No amenities selected.</p>
                  )}
                </div>

                <div className="admin-review-section">
                  <h3>Map Location</h3>
                  <PropertyMap
                    latitude={listing.Latitude}
                    longitude={listing.Longitude}
                    title={listing.Title}
                  />
                </div>
              </div>
            </main>

            <aside className="admin-review-sidebar">
              <div className="admin-review-card">
                <h2>Seller Details</h2>

                <div className="admin-review-seller">
                  <div className="admin-review-avatar">
                    <FiUser />
                  </div>

                  <div>
                    <h3>{sellerName || "Seller"}</h3>
                    <p>{listing.AgencyName || "Independent Seller"}</p>
                  </div>
                </div>

                <div className="admin-review-contact">
                  <FiMail />
                  <span>{listing.Email || "Email unavailable"}</span>
                </div>

                <div className="admin-review-contact">
                  <FiPhone />
                  <span>{listing.PhoneNumber || "Phone unavailable"}</span>
                </div>
              </div>

              <div className="admin-review-card">
                <h2>Listing Package</h2>

                <div className="admin-review-info-row">
                  <span>Tier</span>
                  <strong>{listing.TierName || "Unavailable"}</strong>
                </div>

                <div className="admin-review-info-row">
                  <span>Featured</span>
                  <strong>{listing.IsFeatured ? "Yes" : "No"}</strong>
                </div>

                <div className="admin-review-info-row">
                  <span>Duration</span>
                  <strong>{listing.Duration || 0} days</strong>
                </div>
              </div>

              <div className="admin-review-card">
                <h2>Payment Details</h2>

                <div className="admin-review-payment-summary">
                  <div>
                    <span>Amount</span>
                    <strong>{formatRand(paymentAmount)}</strong>
                  </div>

                  <span
                    className={
                      paymentStatus === "Paid"
                        ? "review-payment-paid"
                        : "review-payment-unpaid"
                    }
                  >
                    {paymentStatus}
                  </span>
                </div>

                <div className="admin-review-info-row">
                  <span>Payment ID</span>
                  <strong>{listing.PaymentID || "Unavailable"}</strong>
                </div>

                <div className="admin-review-info-row">
                  <span>Listing Tier</span>
                  <strong>{listing.TierName || "Unavailable"}</strong>
                </div>

                {listing.PaymentDate && (
                  <div className="admin-review-info-row">
                    <span>Payment Date</span>
                    <strong>
                      {new Date(listing.PaymentDate).toLocaleDateString(
                        "en-ZA",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </strong>
                  </div>
                )}

                {paymentStatus !== "Paid" && (
                  <p className="admin-payment-note">
                    Admin approval is allowed, but this listing will only become
                    public after the seller completes payment.
                  </p>
                )}
              </div>

              {listing.AgencyName && (
                <div className="admin-review-card">
                  <h2>Agency Details</h2>
                  <p>
                    <strong>{listing.AgencyName}</strong>
                  </p>
                  <p>{listing.AgencyDescription}</p>
                  <p>{listing.AgencyContactInfo}</p>
                </div>
              )}

              <div className="admin-review-card">
                <h2>Review Checklist</h2>

                <ul className="admin-review-checklist">
                  {reviewChecklist.map((item) => (
                    <li key={item}>
                      <span>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="admin-review-decision-card">
                <h2>Decision</h2>
                <p>
                  Approve the listing if the content is acceptable. If payment
                  is still outstanding, the listing will remain hidden publicly
                  until the seller pays.
                </p>

                <button
                  type="button"
                  className="approve-btn"
                  disabled={approveMutation.isPending}
                  onClick={() => approveMutation.mutate(id)}
                >
                  {approveMutation.isPending
                    ? "Approving..."
                    : "Approve Listing"}
                </button>

                <button
                  type="button"
                  className="reject-btn"
                  disabled={rejectMutation.isPending}
                  onClick={() => {
                    setShowRejectModal(true);
                    setActionError("");
                  }}
                >
                  Reject Listing
                </button>
              </div>
            </aside>
          </div>
        </div>

        {showRejectModal && (
          <div className="reject-modal-backdrop">
            <div className="reject-modal">
              <h2>Reject Listing</h2>
              <p>
                Give the seller a clear reason why this listing cannot be
                approved.
              </p>

              <form onSubmit={handleRejectSubmit}>
                <textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Example: Images are unclear or the address does not match the property location."
                  rows="5"
                />

                <div className="reject-modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setShowRejectModal(false);
                      setRejectionReason("");
                      setActionError("");
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="confirm-reject-btn"
                    disabled={rejectMutation.isPending}
                  >
                    {rejectMutation.isPending
                      ? "Rejecting..."
                      : "Confirm Rejection"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
    </MainLayout>
  );
}