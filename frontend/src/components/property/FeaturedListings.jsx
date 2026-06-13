import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getFeaturedListings } from "../../api/listingApi";
import PropertyCard from "./PropertyCard";
import "../../styles/featured-listings.css";

export default function FeaturedListings() {
  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["featured-listings"],
    queryFn: getFeaturedListings,
  });

  return (
    <section className="featured-section">
      <div className="container">
        <div className="featured-header">
          <div>
            <p className="section-label">Featured</p>
            <h2 className="section-title">Featured Properties</h2>
            <p className="section-description">
              Explore premium listings selected for maximum visibility on
              LandMine.
            </p>
          </div>

          <Link to="/listings" className="featured-view-all">
            View all properties
          </Link>
        </div>

        {isLoading && (
          <div className="featured-grid">
            {[1, 2, 3].map((item) => (
              <div key={item} className="featured-skeleton" />
            ))}
          </div>
        )}

        {isError && (
          <div className="featured-message featured-error">
            Failed to load featured listings.
            <p>{error.message}</p>
          </div>
        )}

        {!isLoading && !isError && listings.length === 0 && (
          <div className="featured-message">
            <h3>No featured listings yet</h3>
            <p>Once sellers publish featured properties, they will appear here.</p>
          </div>
        )}

        {!isLoading && !isError && listings.length > 0 && (
          <div className="featured-grid">
            {listings.slice(0, 6).map((listing) => (
              <PropertyCard
                key={listing.ListingID || listing.listingID}
                listing={listing}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}