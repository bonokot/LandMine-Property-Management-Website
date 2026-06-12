import api from "./axios";

const normalizeListingsResponse = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data.listings)) {
    return data.listings;
  }

  if (Array.isArray(data.data)) {
    return data.data;
  }

  return [];
};

const isFeaturedListing = (listing) => {
  const tierName =
    listing.TierName ||
    listing.tierName ||
    listing.ListingTierName ||
    listing.listingTierName ||
    "";

  const featuredValue =
    listing.IsFeatured ??
    listing.isFeatured ??
    listing.Featured ??
    listing.featured ??
    false;

  return (
    featuredValue === true ||
    featuredValue === 1 ||
    featuredValue === "1" ||
    featuredValue === "true" ||
    tierName.toLowerCase() === "premium"
  );
};

export const getListings = async (filters = {}) => {
  const response = await api.get("/listings/listings", {
    params: filters,
  });

  return normalizeListingsResponse(response.data);
};

export const getFeaturedListings = async () => {
  const response = await api.get("/listings/listings");

  console.log("Listings API response:", response.data);

  const listings = normalizeListingsResponse(response.data);

  const featuredListings = listings.filter(isFeaturedListing);

  return featuredListings.slice(0, 6);
};