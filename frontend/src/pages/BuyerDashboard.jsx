import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";
import { getSavedProperties, unsaveProperty } from "../api/listingApi";
import { formatRand } from "../utilities/formatCurrency";
import { getImageUrl } from "../utilities/getImageUrl";

import "../styles/buyer-dashboard.css";

export default function BuyerDashboard() {
  const { authUser } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: savedProperties = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["buyer-saved-properties"],
    queryFn: getSavedProperties,
  });

  const removeSavedMutation = useMutation({
    mutationFn: unsaveProperty,
    onSuccess: () => {
      queryClient.invalidateQueries(["buyer-saved-properties"]);
      queryClient.invalidateQueries(["save-status"]);
    },
  });

  return (
    <MainLayout>
      <section className="buyer-dashboard-page">
        <div className="container">
          <div className="buyer-dashboard-header">
            <div>
              <p className="section-label">Buyer Dashboard</p>

              <h1>
                Welcome,{" "}
                {authUser?.FirstName || authUser?.firstName || "Buyer"}
              </h1>

              <p>
                View your saved properties and keep track of homes you are
                interested in.
              </p>
            </div>

            <Link to="/listings" className="browse-listings-btn">
              Browse Listings
            </Link>
          </div>

          <div className="buyer-dashboard-stats-grid">
            <div className="buyer-dashboard-stat">
              <span>Saved Properties</span>
              <strong>{savedProperties.length}</strong>
            </div>
          </div>

          <div className="buyer-dashboard-section">
            <div className="buyer-section-header">
              <h2>Saved Properties</h2>
              <p>Properties you saved while browsing.</p>
            </div>

            {isLoading && (
              <div className="saved-properties-grid">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="saved-property-skeleton" />
                ))}
              </div>
            )}

            {isError && (
              <div className="buyer-dashboard-message error">
                <h2>Could not load saved properties</h2>
                <p>{error.message}</p>
              </div>
            )}

            {!isLoading && !isError && savedProperties.length === 0 && (
              <div className="buyer-dashboard-message">
                <h2>No saved properties yet</h2>
                <p>
                  Browse approved listings and save the ones you are interested
                  in.
                </p>

                <Link to="/listings">Browse Properties</Link>
              </div>
            )}

            {!isLoading && !isError && savedProperties.length > 0 && (
              <div className="saved-properties-grid">
                {savedProperties.map((property) => (
                  <article
                    key={property.ListingID}
                    className="saved-property-card"
                  >
                    <div className="saved-property-image">
                      <img
                        src={getImageUrl(property.PrimaryImage)}
                        alt={property.Title}
                      />

                      {property.IsFeatured ? (
                        <span className="featured-badge">Featured</span>
                      ) : null}
                    </div>

                    <div className="saved-property-body">
                      <div className="saved-property-title-row">
                        <h2>{property.Title}</h2>
                        <strong>{formatRand(property.Price)}</strong>
                      </div>

                      <p className="saved-property-address">
                        {property.Address}
                      </p>

                      <div className="saved-property-meta">
                        <span>{property.PropertyType}</span>
                        <span>{property.NumBedrooms} Bed</span>
                        <span>{property.NumBathrooms} Bath</span>
                        <span>{property.NumParkings} Parking</span>
                      </div>

                      <p className="saved-date">
                        Saved on{" "}
                        {new Date(property.DateSaved).toLocaleDateString(
                          "en-ZA",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </p>

                      <div className="saved-property-actions">
                        <Link
                          to={`/listings/${property.ListingID}`}
                          className="view-saved-property-btn"
                        >
                          View Property
                        </Link>

                        <button
                          type="button"
                          className="remove-saved-btn"
                          disabled={removeSavedMutation.isPending}
                          onClick={() =>
                            removeSavedMutation.mutate(property.ListingID)
                          }
                        >
                          {removeSavedMutation.isPending
                            ? "Removing..."
                            : "Remove from Saved"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}