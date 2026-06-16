const COMPARE_KEY = "landmine_compare_listings";
const MAX_COMPARE_ITEMS = 3;

export const getCompareListingIds = () => {
  try {
    const stored = localStorage.getItem(COMPARE_KEY);

    if (!stored) return [];

    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.map(Number).filter((id) => Number.isInteger(id));
  } catch {
    return [];
  }
};

export const addCompareListingId = (listingId) => {
  const id = Number(listingId);

  if (!Number.isInteger(id)) {
    return {
      success: false,
      message: "Invalid listing ID.",
      ids: getCompareListingIds(),
    };
  }

  const currentIds = getCompareListingIds();

  if (currentIds.includes(id)) {
    return {
      success: true,
      message: "Property is already in comparison.",
      ids: currentIds,
    };
  }

  if (currentIds.length >= MAX_COMPARE_ITEMS) {
    return {
      success: false,
      message: "You can compare a maximum of 3 properties.",
      ids: currentIds,
    };
  }

  const updatedIds = [...currentIds, id];

  localStorage.setItem(COMPARE_KEY, JSON.stringify(updatedIds));

  window.dispatchEvent(new Event("compare-updated"));

  return {
    success: true,
    message: "Property added to comparison.",
    ids: updatedIds,
  };
};

export const removeCompareListingId = (listingId) => {
  const id = Number(listingId);

  const updatedIds = getCompareListingIds().filter(
    (storedId) => storedId !== id
  );

  localStorage.setItem(COMPARE_KEY, JSON.stringify(updatedIds));

  window.dispatchEvent(new Event("compare-updated"));

  return updatedIds;
};

export const clearCompareListings = () => {
  localStorage.removeItem(COMPARE_KEY);

  window.dispatchEvent(new Event("compare-updated"));
};