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