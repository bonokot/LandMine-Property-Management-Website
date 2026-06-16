import api from "./axios";

const getAuthHeader = () => {
  const token = localStorage.getItem("landmine_token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getPendingListings = async () => {
  const response = await api.get("/admin/listings/pending", {
    headers: getAuthHeader(),
  });

  return response.data;
};

export const approveListing = async (listingId) => {
  const response = await api.patch(
    `/admin/listings/${listingId}/approve`,
    {},
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const rejectListing = async (listingId, reason) => {
  const response = await api.patch(
    `/admin/listings/${listingId}/reject`,
    { reason },
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const getAdminListingReviewDetails = async (listingId) => {
  const response = await api.get(`/admin/listings/${listingId}/review`, {
    headers: getAuthHeader(),
  });

  return response.data;
};

export const getAdminListingTiers = async () => {
  const response = await api.get("/admin/settings/listing-tiers", {
    headers: getAuthHeader(),
  });

  return response.data;
};

export const updateAdminListingTier = async (tierId, tierData) => {
  const response = await api.put(
    `/admin/settings/listing-tiers/${tierId}`,
    tierData,
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const registerAdmin = async (adminData) => {
  const response = await api.post("/admin/register-admin", adminData, {
    headers: getAuthHeader(),
  });

  return response.data;
};