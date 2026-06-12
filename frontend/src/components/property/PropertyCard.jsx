import { Link } from "react-router-dom";
import { FiMapPin, FiHome } from "react-icons/fi";
import { MdBed, MdBathtub, MdDirectionsCar } from "react-icons/md";
import { formatRand } from "../../utilities/formatCurrency";

export default function PropertyCard({ listing }) {
  const listingId =
    listing.ListingID ||
    listing.listingID ||
    listing.id;

  const title =
    listing.Title ||
    listing.title ||
    "Untitled Property";

  const description =
    listing.Description ||
    listing.description ||
    "";

  const price =
    listing.Price ||
    listing.price;

  const address =
    listing.Address ||
    listing.address ||
    "Address unavailable";

  const bedrooms =
    listing.NumBedrooms ??
    listing.numBedrooms ??
    0;

  const bathrooms =
    listing.NumBathrooms ??
    listing.numBathrooms ??
    0;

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

  const imageUrl =
    listing.PrimaryImage ||
    listing.primaryImage ||
    listing.Url ||
    listing.url ||
    listing.ImageUrl ||
    listing.imageUrl ||
    "https://images.unsplash.com/photo-1560518883-ce09059eeffa";

  return (
    <article className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition group">
      <Link to={`/listings/${listingId}`} className="block">
        <div className="relative h-56 overflow-hidden bg-[#E2DCD4]">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />

          {isFeatured && (
            <span className="absolute top-4 left-4 bg-[#8B7057] text-white text-xs font-semibold px-3 py-1 rounded-full">
              Featured
            </span>
          )}

          {tierName && (
            <span className="absolute top-4 right-4 bg-white/90 text-[#5B4E41] text-xs font-semibold px-3 py-1 rounded-full">
              {tierName}
            </span>
          )}
        </div>
      </Link>

      <div className="p-5">
        <p className="text-2xl font-bold text-[#5B4E41] mb-2">
          {formatRand(price)}
        </p>

        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {title}
        </h3>

        <div className="flex items-start gap-2 text-gray-600 mb-4">
          <FiMapPin className="text-[#8B7057] mt-1 shrink-0" />
          <span className="text-sm line-clamp-2">
            {address}
          </span>
        </div>

        {description && (
          <p className="text-sm text-gray-600 mb-5 line-clamp-2">
            {description}
          </p>
        )}

        <div className="flex items-center gap-4 text-gray-700 text-sm mb-5">
          <span className="flex items-center gap-1">
            <MdBed className="text-lg text-[#8B7057]" />
            {bedrooms} Bed
          </span>

          <span className="flex items-center gap-1">
            <MdBathtub className="text-lg text-[#8B7057]" />
            {bathrooms} Bath
          </span>

          <span className="flex items-center gap-1">
            <MdDirectionsCar className="text-lg text-[#8B7057]" />
            {parkings} Parking
          </span>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <span className="flex items-center gap-1 text-sm text-gray-600">
            <FiHome className="text-[#8B7057]" />
            {tierName || "Property"}
          </span>

          <Link
            to={`/listings/${listingId}`}
            className="text-[#5B4E41] font-semibold hover:text-[#8B7057] transition"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}