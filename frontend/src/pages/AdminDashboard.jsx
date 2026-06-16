import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import {approveListing, getPendingListings, rejectListing,} from "../api/adminApi";
import { formatRand } from "../utilities/formatCurrency";
import { getImageUrl } from "../utilities/getImageUrl";

import "../styles/admin-dashboard.css";

export default function AdminDashboard() {
  const queryClient = useQueryClient();

  const [selectedListing, setSelectedListing] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionError, setActionError] = useState("");

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-pending-listings"],
    queryFn: getPendingListings,
  });

  const approveMutation = useMutation({
    mutationFn: approveListing,
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-pending-listings"]);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ listingId, reason }) => rejectListing(listingId, reason),
    onSuccess: () => {
      setSelectedListing(null);
      setRejectionReason("");
      setActionError("");
      queryClient.invalidateQueries(["admin-pending-listings"]);
    },
    onError: (err) => {
      setActionError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not reject listing."
      );
    },
  });

  const handleApprove = async (listingId) => {
    setActionError("");

    try {
      await approveMutation.mutateAsync(listingId);
    } catch (err) {
      setActionError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not approve listing."
      );
    }
  };

  const handleRejectSubmit = (event) => {
    event.preventDefault();

    if (!rejectionReason.trim()) {
      setActionError("Please provide a rejection reason.");
      return;
    }

    rejectMutation.mutate({
      listingId: selectedListing.ListingID,
      reason: rejectionReason,
    });
  };

  return (
    <MainLayout>
      <section className="admin-dashboard-page">
        <div className="container">
          <div className="admin-tools-panel">
            <div className="admin-tools-copy">
              <p className="admin-tools-label">Admin Tools</p>
              <h2>Platform Management</h2>
              <p>Manage system settings and internal admin access.</p>
            </div>

            <div className="admin-tools-actions">
              <Link to="/admin/settings" className="admin-tool-btn">
                System Settings
              </Link>

              <Link to="/admin/register-admin" className="admin-tool-btn secondary">
                Register Admin
              </Link>
            </div>
          </div>

          <div className="admin-dashboard-header">
            <div>
              <p className="section-label">Admin Dashboard</p>
              <h1>Listing Approvals</h1>
              <p>
                Review pending property listings before they become visible to buyers.
              </p>
            </div>

            <div className="admin-pending-count">
              <span>Pending</span>
              <strong>{listings.length}</strong>
            </div>
          </div>

          {actionError && (
            <div className="admin-alert admin-alert-error">{actionError}</div>
          )}

          {isLoading && (
            <div className="admin-listings-grid">
              {[1, 2, 3].map((item) => (
                <div key={item} className="admin-listing-skeleton" />
              ))}
            </div>
          )}

          {isError && (
            <div className="admin-message admin-message-error">
              <h2>Could not load pending listings</h2>
              <p>{error.message}</p>
            </div>
          )}

          {!isLoading && !isError && listings.length === 0 && (
            <div className="admin-message">
              <h2>No pending listings</h2>
              <p>All submitted listings have been reviewed.</p>
            </div>
          )}

          {!isLoading && !isError && listings.length > 0 && (
            <div className="admin-listings-grid">
              {listings.map((listing) => {
                const imageUrl = getImageUrl(listing.PrimaryImage);

                const sellerName = `${listing.FirstName || ""} ${
                  listing.Surname || ""
                }`.trim();

                return (
                  <article key={listing.ListingID} className="admin-listing-card">
                    <div className="admin-listing-image">
                      <img src={imageUrl} alt={listing.Title} />
                      <span
                        className={
                          listing.ResubmissionCount > 0
                            ? "admin-status-badge resubmitted"
                            : "admin-status-badge"
                        }
                      >
                        {listing.ResubmissionCount > 0 ? "Resubmitted" : "Pending"}
                      </span>
                    </div>

                    <div className="admin-listing-body">
                      <div className="admin-listing-title-row">
                        <div>
                          <h2>{listing.Title}</h2>
                          <p>{listing.Address}</p>
                        </div>

                        <strong>{formatRand(listing.Price)}</strong>
                      </div>

                      <p className="admin-listing-description">
                        {listing.Description}
                      </p>

                      <div className="admin-listing-meta">
                        <span>{listing.PropertyType}</span>
                        <span>{listing.NumBedrooms} Bed</span>
                        <span>{listing.NumBathrooms} Bath</span>
                        <span>{listing.NumParkings} Parking</span>
                        <span>Tier: {listing.TierName}</span>
                      </div>

                      <div className="admin-payment-box">
                        <div>
                          <span>Payment</span>
                          <strong>{formatRand(listing.PaymentAmount || 0)}</strong>
                        </div>

                        <span
                          className={
                            listing.PaymentStatus === "Paid"
                              ? "admin-payment-status paid"
                              : "admin-payment-status unpaid"
                          }
                        >
                          {listing.PaymentStatus || "Not Paid"}
                        </span>
                      </div>

                      {listing.ResubmissionCount > 0 && (
                        <div className="admin-resubmission-box">
                          <strong>Resubmitted listing</strong>
                          <p>
                            This listing was previously rejected and has been edited by the seller.
                          </p>

                          {listing.LastRejectedReason && (
                            <p>
                              <strong>Previous reason:</strong> {listing.LastRejectedReason}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="admin-seller-box">
                        <h3>Seller</h3>
                        <p>{sellerName || "Seller"}</p>
                        <span>{listing.Email}</span>
                        <span>{listing.PhoneNumber}</span>
                      </div>

                      <div className="admin-listing-actions">
                        <Link
                          to={`/admin/listings/${listing.ListingID}/review`}
                          className="review-btn"
                        >
                          Review Listing
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {selectedListing && (
          <div className="reject-modal-backdrop">
            <div className="reject-modal">
              <h2>Reject Listing</h2>
              <p>
                Provide a reason for rejecting{" "}
                <strong>{selectedListing.Title}</strong>.
              </p>

              <form onSubmit={handleRejectSubmit}>
                <textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Example: Images are unclear or important property details are missing."
                  rows="5"
                />

                <div className="reject-modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setSelectedListing(null);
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