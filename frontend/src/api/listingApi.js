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

export const getAllAgencies = async () => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.get("/listings/agencies", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const selectListingRepresentation = async (payload) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.post("/listings/listing-representation", payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const saveProperty = async (listingId) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.post(
    `/listings/listings/${listingId}/save`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const unsaveProperty = async (listingId) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.delete(`/listings/listings/${listingId}/save`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getSavedProperties = async () => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.get("/listings/buyer/saved", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getSaveStatus = async (listingId) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.get(
    `/listings/listings/${listingId}/save-status`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const updateListing = async (listingId, formData) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.put(
    `/listings/updateListing/${listingId}`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const getEditableListingById = async (listingId) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.get(`/listings/seller/listings/${listingId}/edit`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateListingAvailability = async (
  listingId,
  availabilityStatus
) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.patch(
    `/listings/${listingId}/availability`,
    { availabilityStatus },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const removeSellerListing = async (listingId) => {
  const token = localStorage.getItem("landmine_token");

  const response = await api.delete(`/listings/${listingId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getListingsForComparison = async (listingIds) => {
  const response = await api.get("/listings/compare", {
    params: {
      ids: listingIds.join(","),
    },
  });

  return response.data;
};

export const getListingSearchSuggestions = async (query) => {
  const response = await api.get("/listings/search-suggestions", {
    params: {
      q: query,
    },
  });

  return response.data;
};