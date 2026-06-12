import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getFeaturedListings } from "../../api/listingApi";
import PropertyCard from "./PropertyCard";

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
    <section className="bg-[#E2DCD4] py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-[#8B7057] uppercase tracking-[0.25em] text-sm font-semibold mb-2">
              Featured
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-[#5B4E41]">
              Featured Properties
            </h2>

            <p className="text-gray-700 mt-3 max-w-2xl">
              Explore premium listings selected for maximum visibility on
              LandMine.
            </p>
          </div>

          <Link
            to="/listings"
            className="text-[#5B4E41] font-semibold hover:text-[#8B7057]"
          >
            View all properties
          </Link>
        </div>

        {isLoading && (
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white rounded-2xl h-96 animate-pulse"
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="bg-white rounded-xl p-6 text-red-600">
            Failed to load featured listings.
            <p className="text-sm mt-2">{error.message}</p>
          </div>
        )}

        {!isLoading && !isError && listings.length === 0 && (
          <div className="bg-white rounded-xl p-8 text-center">
            <h3 className="text-xl font-semibold text-[#5B4E41] mb-2">
              No featured listings yet
            </h3>
            <p className="text-gray-600">
              Once sellers publish featured properties, they will appear here.
            </p>
          </div>
        )}

        {!isLoading && !isError && listings.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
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