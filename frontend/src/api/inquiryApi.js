import api from "./axios";

const getAuthHeader = () => {
  const token = localStorage.getItem("landmine_token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const sendInquiry = async (listingId, message) => {
  const response = await api.post(
    `/inquiries/listings/${listingId}`,
    { message },
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};

export const getSellerInquiries = async () => {
  const response = await api.get("/inquiries/seller", {
    headers: getAuthHeader(),
  });

  return response.data;
};

export const updateInquiryStatus = async (inquiryId, status) => {
  const response = await api.patch(
    `/inquiries/${inquiryId}/status`,
    { status },
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};