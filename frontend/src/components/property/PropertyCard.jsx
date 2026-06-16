import { Link } from "react-router-dom";
import { FiMapPin, FiHome } from "react-icons/fi";
import { MdBed, MdBathtub, MdDirectionsCar } from "react-icons/md";
import { formatRand } from "../../utilities/formatCurrency";
import { getImageUrl } from "../../utilities/getImageUrl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import { getSaveStatus, saveProperty, unsaveProperty } from "../../api/listingApi";
import { addCompareListingId } from "../../utilities/compareStorage";
import "../../styles/property-card.css";

export default function PropertyCard({ listing }) {
  const listingId = listing.ListingID || listing.listingID || listing.id;

  const title = listing.Title || listing.title || "Untitled Property";
  const description = listing.Description || listing.description || "";
  const price = listing.Price || listing.price;
  const address = listing.Address || listing.address || "Address unavailable";
  const propertyType = listing.PropertyType || listing.propertyType || "Property";

  const bedrooms = listing.NumBedrooms ?? listing.numBedrooms ?? 0;
  const bathrooms = listing.NumBathrooms ?? listing.numBathrooms ?? 0;
  const parkings =
    listing.NumParkings ??
    listing.numParkings ??
    listing.NumParking ??
    listing.numParking ??
    0;

  const tierName =
    listing.TierName ||
    listing.tierName ||
    listing.ListingTierName ||
    listing.listingTierName ||
    "";

  const isFeatured =
    listing.IsFeatured === true ||
    listing.IsFeatured === 1 ||
    listing.isFeatured === true ||
    listing.isFeatured === 1 ||
    listing.Featured === true ||
    listing.Featured === 1 ||
    listing.featured === true ||
    listing.featured === 1 ||
    tierName.toLowerCase() === "premium";

  const imageUrl = getImageUrl(listing.PrimaryImage);

  const queryClient = useQueryClient();
  const { authUser, isLoggedIn } = useAuth();

  const userType = authUser?.UserType || authUser?.userType;
  const isBuyer = isLoggedIn && userType === "Buyer";

  //const listingId = listing.ListingID || listing.listingId;

  const { data: saveStatus } = useQuery({
    queryKey: ["save-status", listingId],
    queryFn: () => getSaveStatus(listingId),
    enabled: Boolean(listingId) && isBuyer,
  });

  const saveMutation = useMutation({
    mutationFn: () => saveProperty(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries(["save-status", listingId]);
      queryClient.invalidateQueries(["buyer-saved-properties"]);
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: () => unsaveProperty(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries(["save-status", listingId]);
      queryClient.invalidateQueries(["buyer-saved-properties"]);
    },
  });

  const isSaved = saveStatus?.saved;
  const isSaveLoading = saveMutation.isPending || unsaveMutation.isPending;

  return (
    <article className="property-card">
      <Link to={`/listings/${listingId}`} className="property-card-image-link">
        <div className="property-card-image-wrapper">
          <img src={imageUrl} alt={title} />

          {isFeatured && <span className="property-badge">Featured</span>}

          {tierName && <span className="property-tier">{tierName}</span>}
        </div>
      </Link>

      <div className="property-card-body">
        <p className="property-price">{formatRand(price)}</p>

        <div className="property-card-title-row">
          <h3>{listing.Title}</h3>

          {isBuyer && (
            <button
              type="button"
              className={isSaved ? "card-save-btn saved" : "card-save-btn"}
              disabled={isSaveLoading}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                if (isSaved) {
                  unsaveMutation.mutate();
                } else {
                  saveMutation.mutate();
                }
              }}
            >
              {isSaveLoading ? "..." : isSaved ? "Saved" : "Save"}
            </button>
          )}
        </div>

        <div className="property-location">
          <FiMapPin />
          <span>{address}</span>
        </div>

        {description && <p className="property-description">{description}</p>}

        <div className="property-features">
          <span>
            <MdBed />
            {bedrooms} Bed
          </span>

          <span>
            <MdBathtub />
            {bathrooms} Bath
          </span>

          <span>
            <MdDirectionsCar />
            {parkings} Parking
          </span>
        </div>

        <div className="property-card-footer">
          <button
            type="button"
            className="compare-property-btn"
            onClick={() => {
              const result = addCompareListingId(listing.ListingID);
              alert(result.message);
            }}
          >
            Compare
          </button>
          <span>
            <FiHome />
            {propertyType}
          </span>

          <Link to={`/listings/${listingId}`} className="property-details-link">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}