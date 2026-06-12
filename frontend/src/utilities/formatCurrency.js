export const formatRand = (amount) => {
  if (amount === null || amount === undefined) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(amount);
};