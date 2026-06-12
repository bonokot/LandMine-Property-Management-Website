import { useState } from "react";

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
  const [filters, setFilters] = useState({
    location: "",
    propertyType: "",
    minPrice: "",
    maxPrice: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  };

  const handleSearch = (event) => {
    event.preventDefault();

    console.log("Search filters:", filters);

    // Later, we will navigate to the listings page with these filters.
    // Example:
    // /listings?city=Johannesburg&minPrice=500000&maxPrice=2000000
  };

  return (
    <form
      onSubmit={handleSearch}
      className="
        bg-white
        rounded-2xl
        shadow-xl
        p-6
        max-w-6xl
        mx-auto
      "
    >
      <div className="grid md:grid-cols-5 gap-4">
        <input
          type="text"
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="Location"
          className="
            border
            border-gray-300
            rounded-lg
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-[#8B7057]
          "
        />

        <select
          name="propertyType"
          value={filters.propertyType}
          onChange={handleChange}
          className="
            border
            border-gray-300
            rounded-lg
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-[#8B7057]
          "
        >
          <option value="">Property Type</option>
          <option value="House">House</option>
          <option value="Apartment">Apartment</option>
          <option value="Townhouse">Townhouse</option>
          <option value="Land">Land</option>
          <option value="Commercial">Commercial</option>
        </select>

        <select
          name="minPrice"
          value={filters.minPrice}
          onChange={handleChange}
          className="
            border
            border-gray-300
            rounded-lg
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-[#8B7057]
          "
        >
          <option value="">Min Price</option>
          {priceOptions.map((price) => (
            <option key={price.value} value={price.value}>
              {price.label}
            </option>
          ))}
        </select>

        <select
          name="maxPrice"
          value={filters.maxPrice}
          onChange={handleChange}
          className="
            border
            border-gray-300
            rounded-lg
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-[#8B7057]
          "
        >
          <option value="">Max Price</option>
          {priceOptions.map((price) => (
            <option key={price.value} value={price.value}>
              {price.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="
            bg-[#5B4E41]
            text-white
            rounded-lg
            px-4
            py-3
            font-semibold
            hover:bg-[#4a3f34]
            transition
          "
        >
          Search
        </button>
      </div>
    </form>
  );
}