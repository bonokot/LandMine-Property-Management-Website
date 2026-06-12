import { FaShieldAlt, FaSearchLocation, FaRegHandshake } from "react-icons/fa";
import { MdVerified, MdOutlinePayments } from "react-icons/md";

const benefits = [
  {
    title: "Verified Listings",
    description:
      "Listings go through an approval process before appearing publicly on LandMine.",
    icon: MdVerified,
  },
  {
    title: "Smart Property Search",
    description:
      "Search by location, price range, bedrooms, bathrooms and amenities.",
    icon: FaSearchLocation,
  },
  {
    title: "Seller Exposure",
    description:
      "Premium listing tiers help sellers increase the visibility of their properties.",
    icon: FaRegHandshake,
  },
  {
    title: "Secure Listing Flow",
    description:
      "Admin approval and controlled listing statuses help keep the platform reliable.",
    icon: FaShieldAlt,
  },
  {
    title: "Simple Payments",
    description:
      "Sellers can easily manage listing payments from their dashboard.",
    icon: MdOutlinePayments,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-[#E2DCD4] py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <p className="text-[#8B7057] uppercase tracking-[0.25em] text-sm font-semibold mb-2">
              Why LandMine
            </p>

            <h2 className="text-3xl md:text-5xl font-bold text-[#5B4E41] leading-tight mb-6">
              A modern property platform built for buyers and sellers.
            </h2>

            <p className="text-gray-700 text-lg leading-relaxed">
              LandMine makes it easier for buyers to discover properties and for
              sellers to publish listings with clear approval, visibility and
              payment workflows.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#E2DCD4] flex items-center justify-center mb-5">
                    <Icon className="text-2xl text-[#5B4E41]" />
                  </div>

                  <h3 className="text-lg font-bold text-[#5B4E41] mb-2">
                    {benefit.title}
                  </h3>

                  <p className="text-sm text-gray-600 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}