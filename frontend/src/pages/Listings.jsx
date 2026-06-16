import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import PropertyCard from "../components/property/PropertyCard";
import ListingsFilters from "../components/listings/ListingsFilters";
import { getListings, getAmenities } from "../api/listingApi";

import "../styles/listings.css";

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    location: searchParams.get("location") || "",
    propertyType: searchParams.get("propertyType") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    bathrooms: searchParams.get("bathrooms") || "",
    parkings: searchParams.get("parkings") || "",
    amenities: searchParams.get("amenities")
      ? searchParams.get("amenities").split(",")
      : [],
  });

  const { data: amenities = [], isLoading: isLoadingAmenities } = useQuery({
    queryKey: ["amenities"],
    queryFn: getAmenities,
  });

  const apiFilters = useMemo(
    () => ({
      search: filters.location || undefined,
      propertyType: filters.propertyType || undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      bedrooms: filters.bedrooms || undefined,
      bathrooms: filters.bathrooms || undefined,
      parkings: filters.parkings || undefined,
      amenities: filters.amenities.length
        ? filters.amenities.join(",")
        : undefined,
      limit: 20,
    }),
    [filters]
  );

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["listings", apiFilters],
    queryFn: () => getListings(apiFilters),
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  };

  const handleLocationChange = (value) => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      location: value,
    }));
  };

  const handleAmenityChange = (event) => {
    const { value, checked } = event.target;

    setFilters((currentFilters) => {
      const currentAmenities = currentFilters.amenities || [];

      return {
        ...currentFilters,
        amenities: checked
          ? [...currentAmenities, value]
          : currentAmenities.filter((amenityId) => amenityId !== value),
      };
    });
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();

    const params = {};

    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          params[key] = value.join(",");
        }
      } else if (value) {
        params[key] = value;
      }
    });

    setSearchParams(params);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      location: "",
      propertyType: "",
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      bathrooms: "",
      parkings: "",
      amenities: [],
    };

    setFilters(clearedFilters);
    setSearchParams({});
  };

  useEffect(() => {
    setFilters({
      location: searchParams.get("location") || "",
      propertyType: searchParams.get("propertyType") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      bedrooms: searchParams.get("bedrooms") || "",
      bathrooms: searchParams.get("bathrooms") || "",
      parkings: searchParams.get("parkings") || "",
      amenities: searchParams.get("amenities")
        ? searchParams.get("amenities").split(",")
        : [],
    });
  }, [searchParams]);

  return (
    <MainLayout>
      <section className="listings-page">
        <div className="container">
          <div className="listings-header">
            <p className="section-label">Properties</p>

            <h1>Browse Properties</h1>

            <p>
              Search approved property listings by price, type, bedrooms,
              bathrooms, parking and location.
            </p>
          </div>

          <div className="listings-layout">
            <ListingsFilters
              filters={filters}
              amenities={amenities}
              isLoadingAmenities={isLoadingAmenities}
              onChange={handleChange}
              onLocationChange={handleLocationChange}
              onAmenityChange={handleAmenityChange}
              onSubmit={handleApplyFilters}
              onClear={handleClearFilters}
            />

            <div className="listings-results">
              <div className="listings-results-header">
                <h2>Available Listings</h2>

                {!isLoading && !isError && (
                  <span>{listings.length} result(s)</span>
                )}
              </div>

              {isLoading && (
                <div className="listings-grid">
                  {[1, 2, 3, 4, 5, 6].map((item) => (
                    <div key={item} className="listing-card-skeleton" />
                  ))}
                </div>
              )}

              {isError && (
                <div className="listings-message listings-error">
                  <h3>Could not load listings</h3>
                  <p>
                    {error.response?.data?.error ||
                      error.message ||
                      "Something went wrong."}
                  </p>
                </div>
              )}

              {!isLoading && !isError && listings.length === 0 && (
                <div className="listings-message">
                  <h3>No properties found</h3>
                  <p>
                    Try adjusting your filters or clearing them to view more
                    properties.
                  </p>
                </div>
              )}

              {!isLoading && !isError && listings.length > 0 && (
                <div className="listings-grid">
                  {listings.map((listing) => (
                    <PropertyCard
                      key={listing.ListingID || listing.listingID}
                      listing={listing}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}