export const geocodeAddress = (address) => {
  return new Promise((resolve, reject) => {
    if (!address || !address.trim()) {
      reject(new Error("Address is required before finding coordinates."));
      return;
    }

    if (!window.google || !window.google.maps) {
      reject(
        new Error(
          "Google Maps has not loaded yet. Please refresh the page and try again."
        )
      );
      return;
    }

    const geocoder = new window.google.maps.Geocoder();

    geocoder.geocode(
      {
        address: address.trim(),
        componentRestrictions: {
          country: "ZA",
        },
      },
      (results, status) => {
        if (status !== "OK" || !results || results.length === 0) {
          reject(new Error(`Could not find coordinates. Google status: ${status}`));
          return;
        }

        const location = results[0].geometry.location;

        resolve({
          latitude: location.lat(),
          longitude: location.lng(),
          formattedAddress: results[0].formatted_address,
        });
      }
    );
  });
};