import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FiBell } from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";
import { getSellerInquiries } from "../api/inquiryApi";
import { formatRand } from "../utilities/formatCurrency";
import { getImageUrl } from "../utilities/getImageUrl";
import { getMySellerListings, updateListingAvailability, removeSellerListing } from "../api/listingApi";

import "../styles/seller-dashboard.css";

const getStatusClass = (status) => {
  if (status === "Approved") return "status-approved";
  if (status === "Rejected") return "status-rejected";
  return "status-pending";
};

const getPaymentStatusClass = (status) => {
  if (status === "Paid") return "payment-paid";
  return "payment-not-paid";
};

export default function SellerDashboard() {
  const { authUser } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["seller-listings"],
    queryFn: getMySellerListings,
  });

  const { data: inquiries = [] } = useQuery({
    queryKey: ["seller-inquiries"],
    queryFn: getSellerInquiries,
  });

  const totalListings = listings.length;

  const availabilityMutation = useMutation({
    mutationFn: ({ listingId, availabilityStatus }) =>
      updateListingAvailability(listingId, availabilityStatus),
    onSuccess: () => {
      queryClient.invalidateQueries(["seller-listings"]);
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeSellerListing,
    onSuccess: () => {
      queryClient.invalidateQueries(["seller-listings"]);
    },
  });

  const pendingListings = listings.filter(
    (listing) => listing.Status === "Pending"
  ).length;

  const approvedListings = listings.filter(
    (listing) => listing.Status === "Approved"
  ).length;

  const rejectedListings = listings.filter(
    (listing) => listing.Status === "Rejected"
  ).length;

  const unpaidListings = listings.filter(
    (listing) => listing.PaymentStatus === "Not Paid"
  ).length;

  const newInquiryCount = inquiries.filter(
    (inquiry) => inquiry.Status === "New"
  ).length;

  return (
    <MainLayout>
      <section className="seller-dashboard-page">
        <div className="container">
          <div className="seller-dashboard-header">
            <div>
              <p className="section-label">Seller Dashboard</p>

              <h1>
                Welcome,{" "}
                {authUser?.FirstName || authUser?.firstName || "Seller"}
              </h1>

              <p>
                Manage your submitted property listings, payments, and admin
                approval status.
              </p>
            </div>

            <div className="seller-dashboard-header-actions">
              <Link
                to="/seller/inquiries"
                className="seller-notification-btn"
                aria-label="View buyer inquiries"
              >
                <FiBell />

                {newInquiryCount > 0 && (
                  <span className="notification-count">
                    {newInquiryCount}
                  </span>
                )}
              </Link>

              <Link
                to="/seller/listings/representation"
                className="dashboard-primary-btn"
              >
                Upload New Listing
              </Link>
            </div>
          </div>

          <div className="dashboard-stats-grid">
            <div className="dashboard-stat-card">
              <span>Total Listings</span>
              <strong>{totalListings}</strong>
            </div>

            <div className="dashboard-stat-card">
              <span>Pending</span>
              <strong>{pendingListings}</strong>
            </div>

            <div className="dashboard-stat-card">
              <span>Approved</span>
              <strong>{approvedListings}</strong>
            </div>

            <div className="dashboard-stat-card">
              <span>Unpaid</span>
              <strong>{unpaidListings}</strong>
            </div>
          </div>

          <div className="seller-listings-section">
            <div className="seller-listings-header">
              <h2>My Listings</h2>
              <p>
                Listings are only visible publicly once approved by admin.
                Payments are handled through the mock paygate.
              </p>
            </div>

            {isLoading && (
              <div className="seller-listings-grid">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="seller-listing-skeleton" />
                ))}
              </div>
            )}

            {isError && (
              <div className="seller-dashboard-message error">
                <h3>Could not load your listings</h3>
                <p>{error.message}</p>
              </div>
            )}

            {!isLoading && !isError && listings.length === 0 && (
              <div className="seller-dashboard-message">
                <h3>No listings yet</h3>
                <p>
                  Upload your first property listing and submit it for admin
                  approval.
                </p>

                <Link to="/seller/listings/representation">
                  Create Listing
                </Link>
              </div>
            )}

            {!isLoading && !isError && listings.length > 0 && (
              <div className="seller-listings-grid">
                {listings.map((listing) => {
                  const imageUrl = getImageUrl(listing.PrimaryImage);
                  const paymentStatus = listing.PaymentStatus || "Not Paid";
                  const paymentAmount =
                    listing.PaymentAmount ?? listing.Amount ?? 0;

                  return (
                    <article
                      key={listing.ListingID}
                      className="seller-listing-card"
                    >
                      <div className="seller-listing-image">
                        <img src={imageUrl} alt={listing.Title} />

                        <span
                          className={`listing-status ${getStatusClass(
                            listing.Status
                          )}`}
                        >
                          {listing.Status}
                        </span>
                      </div>

                      <div className="seller-listing-body">
                        <div className="seller-listing-title-row">
                          <h3>{listing.Title}</h3>
                          <p>{formatRand(listing.Price)}</p>
                        </div>

                        <p className="seller-listing-address">
                          {listing.Address}
                        </p>

                        <div className="seller-listing-meta">
                          <span>{listing.PropertyType}</span>
                          <span>{listing.NumBedrooms} Bed</span>
                          <span>{listing.NumBathrooms} Bath</span>
                          <span>{listing.NumParkings} Parking</span>
                        </div>

                        <div className="seller-listing-extra">
                          <span>Tier: {listing.TierName}</span>
                          <span>{listing.AmenityCount} amenities</span>
                        </div>

                        <div className="seller-payment-box">
                          <div>
                            <span className="seller-payment-label">
                              Payment
                            </span>

                            <strong>{formatRand(paymentAmount)}</strong>
                          </div>

                          <span
                            className={`seller-payment-status ${getPaymentStatusClass(
                              paymentStatus
                            )}`}
                          >
                            {paymentStatus}
                          </span>
                        </div>

                        <div className="seller-availability-box">
                          <span>Availability</span>

                          <strong
                            className={
                              listing.AvailabilityStatus === "Sold"
                                ? "availability-sold"
                                : "availability-available"
                            }
                          >
                            {listing.AvailabilityStatus || "Available"}
                          </strong>
                        </div>

                        {listing.Status === "Rejected" &&
                          listing.RejectionReason && (
                            <div className="rejection-box">
                              <strong>Rejection reason:</strong>
                              <p>{listing.RejectionReason}</p>
                            </div>
                          )}

                        <div className="seller-listing-actions">
                          {listing.Status === "Approved" && paymentStatus === "Paid" && (
                            <Link to={`/listings/${listing.ListingID}`}>
                              View Public Page
                            </Link>
                          )}

                          {listing.Status === "Approved" && paymentStatus !== "Paid" && (
                            <span className="disabled-action">
                              Pay to publish listing
                            </span>
                          )}

                          {["Rejected", "Pending", "Approved"].includes(listing.Status) && (
                            <Link
                              to={`/seller/listings/${listing.ListingID}/edit`}
                              className="edit-listing-btn"
                            >
                              Edit Listing
                            </Link>
                          )}

                          {paymentStatus !== "Paid" && listing.PaymentID && (
                            <Link
                              to={`/seller/payments/${listing.PaymentID}/pay`}
                              className="pay-now-btn"
                            >
                              Pay Now
                            </Link>
                          )}

                          {listing.Status === "Pending" && (
                            <span className="disabled-action">
                              Awaiting admin approval
                            </span>
                          )}

                          {listing.AvailabilityStatus !== "Sold" && (
                            <button
                              type="button"
                              className="mark-sold-btn"
                              disabled={availabilityMutation.isPending}
                              onClick={() =>
                                availabilityMutation.mutate({
                                  listingId: listing.ListingID,
                                  availabilityStatus: "Sold",
                                })
                              }
                            >
                              Mark as Sold
                            </button>
                          )}

                          {listing.AvailabilityStatus === "Sold" && (
                            <button
                              type="button"
                              className="mark-available-btn"
                              disabled={availabilityMutation.isPending}
                              onClick={() =>
                                availabilityMutation.mutate({
                                  listingId: listing.ListingID,
                                  availabilityStatus: "Available",
                                })
                              }
                            >
                              Mark as Available
                            </button>
                          )}

                          <button
                            type="button"
                            className="remove-listing-btn"
                            disabled={removeMutation.isPending}
                            onClick={() => {
                              const confirmed = window.confirm(
                                "Are you sure you want to remove this listing? This action will hide it from the platform."
                              );

                              if (confirmed) {
                                removeMutation.mutate(listing.ListingID);
                              }
                            }}
                          >
                            Remove Listing
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}