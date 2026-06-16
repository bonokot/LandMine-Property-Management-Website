import { useEffect, useRef } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";

export default function GoogleAddressAutocomplete({
  id = "Address",
  name = "Address",
  value,
  onChange,
  onPlaceSelected,
  placeholder = "Start typing the property address",
}) {
  const placesLibrary = useMapsLibrary("places");
  const containerRef = useRef(null);
  const autocompleteElementRef = useRef(null);

  useEffect(() => {
    if (!placesLibrary || !containerRef.current || autocompleteElementRef.current) {
      return;
    }

    const autocompleteElement = new placesLibrary.PlaceAutocompleteElement({
      componentRestrictions: {
        country: ["za"],
      },
    });

    autocompleteElement.id = id;
    autocompleteElement.setAttribute("name", name);
    autocompleteElement.setAttribute("placeholder", placeholder);

    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(autocompleteElement);

    autocompleteElementRef.current = autocompleteElement;

    const handlePlaceSelect = async (event) => {
      const place = event.placePrediction?.toPlace();

      if (!place) {
        return;
      }

      await place.fetchFields({
        fields: ["formattedAddress", "location", "displayName"],
      });

      const address =
        place.formattedAddress ||
        place.displayName ||
        autocompleteElement.value ||
        "";

      const latitude = place.location?.lat();
      const longitude = place.location?.lng();

      if (!address || latitude === undefined || longitude === undefined) {
        return;
      }

      onChange(address);

      onPlaceSelected({
        address,
        latitude,
        longitude,
        place,
      });
    };

    autocompleteElement.addEventListener(
      "gmp-select",
      handlePlaceSelect
    );

    return () => {
      autocompleteElement.removeEventListener(
        "gmp-select",
        handlePlaceSelect
      );

      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }

      autocompleteElementRef.current = null;
    };
  }, [placesLibrary, id, name, placeholder, onChange, onPlaceSelected]);

  useEffect(() => {
    const autocompleteElement = autocompleteElementRef.current;

    if (!autocompleteElement) {
      return;
    }

    if (typeof value === "string") {
      autocompleteElement.value = value;
    }
  }, [value]);

  return (
    <div className="google-address-autocomplete">
      <div ref={containerRef} />
    </div>
  );
}