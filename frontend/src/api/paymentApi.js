import api from "./axios";

const getAuthHeader = () => {
  const token = localStorage.getItem("landmine_token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getSellerPayments = async () => {
  const response = await api.get("/payments/seller", {
    headers: getAuthHeader(),
  });

  return response.data;
};

export const getPaymentById = async (paymentId) => {
  const response = await api.get(`/payments/${paymentId}`, {
    headers: getAuthHeader(),
  });

  return response.data;
};

export const payPayment = async (paymentId) => {
  const response = await api.patch(
    `/payments/${paymentId}/pay`,
    {},
    {
      headers: getAuthHeader(),
    }
  );

  return response.data;
};