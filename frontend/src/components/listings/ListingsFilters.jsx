import { useState } from "react";

import SearchAutocomplete from "../common/SearchAutocomplete";
import { getListingSearchSuggestions } from "../../api/listingApi";

const priceOptions = [
  { label: "R 250 000", value: 250000 },
  { label: "R 500 000", value: 500000 },
  { label: "R 750 000", value: 750000 },
  { label: "R 1 000 000", value: 1000000 },
  { label: "R 1 500 000", value: 1500000 },
  { label: "R 2 000 000", value: 2000000 },
  { label: "R 2 500 000", value: 2500000 },
  { label: "R 3 000 000", value: 3000000 },
  { label: "R 5 000 000", value: 5000000 },
  { label: "R 10 000 000", value: 10000000 },
];

export default function ListingsFilters({
  filters,
  amenities,
  isLoadingAmenities,
  onChange,
  onLocationChange,
  onAmenityChange,
  onSubmit,
  onClear,
}) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  return (
    <aside className="listings-filters">
      <form className="filters-card" onSubmit={onSubmit}>
        <div className="filters-header">
          <div>
            <h2>Filter Results</h2>
            <p>Refine your property search</p>
          </div>
        </div>

        <div className="filters-basic">
          <div className="filter-group">
            <label htmlFor="location">Location</label>

            <SearchAutocomplete
              id="location"
              name="location"
              value={filters.location}
              onChange={onLocationChange}
              onSelect={onLocationChange}
              fetchSuggestions={getListingSearchSuggestions}
              placeholder="e.g. Sandton, Midrand"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="propertyType">Property Type</label>
            <select
              id="propertyType"
              name="propertyType"
              value={filters.propertyType}
              onChange={onChange}
            >
              <option value="">Any type</option>
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Townhouse">Townhouse</option>
              <option value="Vacant Land">Vacant Land</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="minPrice">Minimum Price</label>
            <select
              id="minPrice"
              name="minPrice"
              value={filters.minPrice}
              onChange={onChange}
            >
              <option value="">No minimum</option>
              {priceOptions.map((price) => (
                <option key={price.value} value={price.value}>
                  {price.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="maxPrice">Maximum Price</label>
            <select
              id="maxPrice"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={onChange}
            >
              <option value="">No maximum</option>
              {priceOptions.map((price) => (
                <option key={price.value} value={price.value}>
                  {price.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          className="advanced-toggle-btn"
          onClick={() => setShowAdvancedFilters((current) => !current)}
        >
          {showAdvancedFilters ? "Hide advanced filters" : "Show advanced filters"}
        </button>

        {showAdvancedFilters && (
          <div className="filters-advanced">
            <div className="filter-row">
              <div className="filter-group">
                <label htmlFor="bedrooms">Bedrooms</label>
                <select
                  id="bedrooms"
                  name="bedrooms"
                  value={filters.bedrooms}
                  onChange={onChange}
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="bathrooms">Bathrooms</label>
                <select
                  id="bathrooms"
                  name="bathrooms"
                  value={filters.bathrooms}
                  onChange={onChange}
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="parkings">Parking Spaces</label>
              <select
                id="parkings"
                name="parkings"
                value={filters.parkings}
                onChange={onChange}
              >
                <option value="">Any</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
            </div>

            <div className="filter-group amenities-filter-group">
              <label>Amenities</label>

              {isLoadingAmenities && (
                <p className="amenities-loading">Loading amenities...</p>
              )}

              {!isLoadingAmenities && amenities.length === 0 && (
                <p className="amenities-loading">No amenities available.</p>
              )}

              {!isLoadingAmenities && amenities.length > 0 && (
                <div className="amenities-checkbox-list">
                  {amenities.map((amenity) => {
                    const amenityId = String(amenity.AmenityID);

                    return (
                      <label key={amenity.AmenityID} className="amenity-checkbox">
                        <input
                          type="checkbox"
                          value={amenityId}
                          checked={filters.amenities.includes(amenityId)}
                          onChange={onAmenityChange}
                        />

                        <span>{amenity.Name}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="filter-actions">
          <button type="submit" className="filter-submit-btn">
            Apply Filters
          </button>

          <button type="button" className="filter-clear-btn" onClick={onClear}>
            Clear Filters
          </button>
        </div>
      </form>
    </aside>
  );
}