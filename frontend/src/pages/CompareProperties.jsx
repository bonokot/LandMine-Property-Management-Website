import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiTrash2 } from "react-icons/fi";
import { MdBed, MdBathtub, MdDirectionsCar } from "react-icons/md";

import MainLayout from "../layouts/MainLayout";
import { getListingsForComparison } from "../api/listingApi";
import {
  clearCompareListings,
  getCompareListingIds,
  removeCompareListingId,
} from "../utilities/compareStorage";
import { formatRand } from "../utilities/formatCurrency";
import { getImageUrl } from "../utilities/getImageUrl";

import "../styles/compare-properties.css";

export default function CompareProperties() {
  const queryClient = useQueryClient();
  const [compareIds, setCompareIds] = useState(getCompareListingIds());

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["compare-listings", compareIds],
    queryFn: () => getListingsForComparison(compareIds),
    enabled: compareIds.length > 0,
  });

  const allAmenityNames = useMemo(() => {
    const names = new Set();

    listings.forEach((listing) => {
      listing.Amenities?.forEach((amenity) => {
        names.add(amenity.Name);
      });
    });

    return [...names].sort();
  }, [listings]);

  const handleRemove = (listingId) => {
    const updatedIds = removeCompareListingId(listingId);
    setCompareIds(updatedIds);
    queryClient.invalidateQueries(["compare-listings"]);
  };

  const handleClear = () => {
    clearCompareListings();
    setCompareIds([]);
    queryClient.removeQueries(["compare-listings"]);
  };

  return (
    <MainLayout>
      <section className="compare-page">
        <div className="container">
          <div className="compare-header">
            <div>
              <p className="section-label">Property Comparison</p>
              <h1>Compare Properties</h1>
              <p>
                Compare price, features, amenities, and property details
                side-by-side.
              </p>
            </div>

            {compareIds.length > 0 && (
              <button
                type="button"
                className="clear-compare-btn"
                onClick={handleClear}
              >
                Clear Comparison
              </button>
            )}
          </div>

          {compareIds.length === 0 && (
            <div className="compare-empty">
              <h2>No properties selected</h2>
              <p>
                Go to the listings page and add up to 3 properties to compare.
              </p>

              <Link to="/listings">Browse Listings</Link>
            </div>
          )}

          {compareIds.length > 0 && isLoading && (
            <div className="compare-empty">
              <h2>Loading comparison...</h2>
            </div>
          )}

          {compareIds.length > 0 && isError && (
            <div className="compare-empty error">
              <h2>Could not load comparison</h2>
              <p>
                {error.response?.data?.error ||
                  error.message ||
                  "Something went wrong."}
              </p>
            </div>
          )}

          {!isLoading && !isError && listings.length > 0 && (
            <div className="compare-table-wrapper">
              <table className="compare-table">
                <colgroup>
                    <col className="compare-label-column" />

                    {listings.map((listing) => (
                    <col
                        key={listing.ListingID}
                        className="compare-listing-column"
                    />
                    ))}
                </colgroup>

                <thead>
                  <tr>
                    <th>Property</th>

                    {listings.map((listing) => (
                      <th key={listing.ListingID}>
                        <div className="compare-property-header">
                          <button
                            type="button"
                            className="remove-compare-btn"
                            onClick={() => handleRemove(listing.ListingID)}
                          >
                            <FiTrash2 />
                          </button>

                          <img
                            src={getImageUrl(listing.PrimaryImage)}
                            alt={listing.Title}
                          />

                          <h3>{listing.Title}</h3>

                          <Link to={`/listings/${listing.ListingID}`}>
                            View Property
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td>Price</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>
                        <strong>{formatRand(listing.Price)}</strong>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td>Address</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>{listing.Address}</td>
                    ))}
                  </tr>

                  <tr>
                    <td>Property Type</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>{listing.PropertyType}</td>
                    ))}
                  </tr>

                  <tr>
                    <td>Bedrooms</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>
                        <MdBed /> {listing.NumBedrooms}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td>Bathrooms</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>
                        <MdBathtub /> {listing.NumBathrooms}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td>Parking</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>
                        <MdDirectionsCar /> {listing.NumParkings}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td>Featured</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>
                        {listing.IsFeatured ? "Yes" : "No"}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td>Description</td>
                    {listings.map((listing) => (
                      <td key={listing.ListingID}>{listing.Description}</td>
                    ))}
                  </tr>

                  {allAmenityNames.map((amenityName) => (
                    <tr key={amenityName}>
                      <td>{amenityName}</td>

                      {listings.map((listing) => {
                        const hasAmenity = listing.Amenities?.some(
                          (amenity) => amenity.Name === amenityName
                        );

                        return (
                          <td key={listing.ListingID}>
                            {hasAmenity ? "✓" : "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!isLoading &&
            !isError &&
            compareIds.length > 0 &&
            listings.length === 0 && (
              <div className="compare-empty">
                <h2>No comparable properties found</h2>
                <p>
                  The selected properties may no longer be available, paid, or
                  approved.
                </p>

                <button type="button" onClick={handleClear}>
                  Clear Comparison
                </button>
              </div>
            )}
        </div>
      </section>
    </MainLayout>
  );
}