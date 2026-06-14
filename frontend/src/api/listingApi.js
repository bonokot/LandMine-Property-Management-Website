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

export const getAmenities = async () => {
  const response = await api.get("/listings/amenities");
  return response.data;
};

export const getFeaturedListings = async () => {
  const response = await api.get("/listings/listings", {
    params: {
      limit: 10,
    },
  });

  const listings = normalizeListingsResponse(response.data);

  const featuredListings = listings.filter(isFeaturedListing);

  if (featuredListings.length > 0) {
    return featuredListings.slice(0, 6);
  }

  return listings.slice(0, 6);
};

export const getListingById = async (id) => {
  const response = await api.get(`/listings/listings/${id}`);
  return response.data;
};

export const createListing = async (formData) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.post("/listings/create", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getMySellerListings = async () => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.get("/listings/seller/my-listings", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};