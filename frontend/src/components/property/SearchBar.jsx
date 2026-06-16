import { useState } from "react";
import { useNavigate } from "react-router-dom";

import SearchAutocomplete from "../common/SearchAutocomplete";
import { getListingSearchSuggestions } from "../../api/listingApi";

import "../../styles/searchbar.css";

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

export default function SearchBar() {
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    location: "",
    propertyType: "",
    minPrice: "",
    maxPrice: "",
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

  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.append(key, value);
      }
    });

    navigate(`/listings?${params.toString()}`);
  };

  return (
    <form className="search-bar" onSubmit={handleSearch}>
      <SearchAutocomplete
        name="location"
        value={filters.location}
        onChange={handleLocationChange}
        onSelect={handleLocationChange}
        fetchSuggestions={getListingSearchSuggestions}
        placeholder="Location"
      />

      <select
        name="propertyType"
        value={filters.propertyType}
        onChange={handleChange}
      >
        <option value="">Property Type</option>
        <option value="House">House</option>
        <option value="Apartment">Apartment</option>
        <option value="Townhouse">Townhouse</option>
        <option value="Vacant Land">Vacant Land</option>
        <option value="Commercial">Commercial</option>
      </select>

      <select name="minPrice" value={filters.minPrice} onChange={handleChange}>
        <option value="">Min Price</option>
        {priceOptions.map((price) => (
          <option key={price.value} value={price.value}>
            {price.label}
          </option>
        ))}
      </select>

      <select name="maxPrice" value={filters.maxPrice} onChange={handleChange}>
        <option value="">Max Price</option>
        {priceOptions.map((price) => (
          <option key={price.value} value={price.value}>
            {price.label}
          </option>
        ))}
      </select>

      <button type="submit">Search</button>
    </form>
  );
}