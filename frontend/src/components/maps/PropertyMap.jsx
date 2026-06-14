import { AdvancedMarker, Map } from "@vis.gl/react-google-maps";
import "../../styles/property-map.css";

const DEFAULT_CENTER = {
  lat: -26.2041,
  lng: 28.0473,
};

export default function PropertyMap({
  latitude,
  longitude,
  title = "Property location",
}) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng);

  const center = hasCoordinates
    ? {
        lat,
        lng,
      }
    : DEFAULT_CENTER;

  return (
    <div className="property-map-wrapper">
      {!hasCoordinates && (
        <div className="property-map-notice">
          Exact coordinates are not available yet. Showing Johannesburg as a
          default location.
        </div>
      )}

      <Map
        defaultCenter={center}
        defaultZoom={hasCoordinates ? 15 : 10}
        gestureHandling="greedy"
        disableDefaultUI={false}
        mapId={import.meta.env.VITE_GOOGLE_MAP_ID}
        className="property-map"
      >
        {hasCoordinates && <AdvancedMarker position={center} title={title} />}
      </Map>
    </div>
  );
}