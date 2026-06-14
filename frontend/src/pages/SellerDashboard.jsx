import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";
import { getMySellerListings } from "../api/listingApi";
import { formatRand } from "../utilities/formatCurrency";

import "../styles/seller-dashboard.css";

const getStatusClass = (status) => {
  if (status === "Approved") return "status-approved";
  if (status === "Rejected") return "status-rejected";
  return "status-pending";
};

export default function SellerDashboard() {
  const { authUser } = useAuth();

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["seller-listings"],
    queryFn: getMySellerListings,
  });

  const totalListings = listings.length;
  const pendingListings = listings.filter(
    (listing) => listing.Status === "Pending"
  ).length;
  const approvedListings = listings.filter(
    (listing) => listing.Status === "Approved"
  ).length;
  const rejectedListings = listings.filter(
    (listing) => listing.Status === "Rejected"
  ).length;

  return (
    <MainLayout>
      <section className="seller-dashboard-page">
        <div className="container">
          <div className="seller-dashboard-header">
            <div>
              <p className="section-label">Seller Dashboard</p>
              <h1>
                Welcome, {authUser?.FirstName || authUser?.firstName || "Seller"}
              </h1>
              <p>
                Manage your submitted property listings and track whether each
                one is pending, approved, or rejected.
              </p>
            </div>

            <Link to="/seller/listings/create" className="dashboard-primary-btn">
              Upload New Listing
            </Link>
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
              <span>Rejected</span>
              <strong>{rejectedListings}</strong>
            </div>
          </div>

          <div className="seller-listings-section">
            <div className="seller-listings-header">
              <h2>My Listings</h2>
              <p>Only approved listings are visible to buyers.</p>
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
                <Link to="/seller/listings/create">Create Listing</Link>
              </div>
            )}

            {!isLoading && !isError && listings.length > 0 && (
              <div className="seller-listings-grid">
                {listings.map((listing) => {
                  const imageUrl =
                    listing.PrimaryImage ||
                    "https://images.unsplash.com/photo-1560518883-ce09059eeffa";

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

                        {listing.Status === "Rejected" &&
                          listing.RejectionReason && (
                            <div className="rejection-box">
                              <strong>Rejection reason:</strong>
                              <p>{listing.RejectionReason}</p>
                            </div>
                          )}

                        <div className="seller-listing-actions">
                          {listing.Status === "Approved" ? (
                            <Link to={`/listings/${listing.ListingID}`}>
                              View Public Page
                            </Link>
                          ) : (
                            <span className="disabled-action">
                              Awaiting public visibility
                            </span>
                          )}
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