import { Link } from "react-router-dom";
import { FaHome, FaBuilding, FaCity, FaWarehouse } from "react-icons/fa";
import { MdLandscape } from "react-icons/md";

const propertyTypes = [
  {
    title: "Houses",
    description: "Find spacious family homes across South Africa.",
    icon: FaHome,
    path: "/listings?type=house",
  },
  {
    title: "Apartments",
    description: "Browse modern apartments in prime locations.",
    icon: FaBuilding,
    path: "/listings?type=apartment",
  },
  {
    title: "Townhouses",
    description: "Discover secure and convenient townhouse living.",
    icon: FaCity,
    path: "/listings?type=townhouse",
  },
  {
    title: "Vacant Land",
    description: "Explore land opportunities for building or investment.",
    icon: MdLandscape,
    path: "/listings?type=land",
  },
  {
    title: "Commercial",
    description: "View spaces for offices, retail and business use.",
    icon: FaWarehouse,
    path: "/listings?type=commercial",
  },
];

export default function PropertyTypes() {
  return (
    <section className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-[#8B7057] uppercase tracking-[0.25em] text-sm font-semibold mb-2">
            Browse
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-[#5B4E41]">
            Browse by Property Type
          </h2>

          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Start your search by choosing the type of property that best fits
            your lifestyle, goals or investment plans.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {propertyTypes.map((type) => {
            const Icon = type.icon;

            return (
              <Link
                key={type.title}
                to={type.path}
                className="
                  group
                  bg-[#F7F5F3]
                  rounded-2xl
                  p-6
                  text-center
                  border
                  border-[#E2DCD4]
                  hover:-translate-y-2
                  hover:shadow-xl
                  transition
                "
              >
                <div
                  className="
                    w-16
                    h-16
                    mx-auto
                    mb-5
                    rounded-full
                    bg-[#E2DCD4]
                    flex
                    items-center
                    justify-center
                    group-hover:bg-[#5B4E41]
                    transition
                  "
                >
                  <Icon className="text-3xl text-[#5B4E41] group-hover:text-white transition" />
                </div>

                <h3 className="text-lg font-bold text-[#5B4E41] mb-2">
                  {type.title}
                </h3>

                <p className="text-sm text-gray-600">
                  {type.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}