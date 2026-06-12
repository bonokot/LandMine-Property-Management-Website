import MainLayout from "../layouts/MainLayout";
import Hero from "../components/home/Hero";
import FeaturedListings from "../components/property/FeaturedListings";
import PropertyTypes from "../components/home/PropertyTypes";
import WhyChooseUs from "../components/home/WhyChooseUs";

export default function Home() {
  return (
    <MainLayout>
      <Hero/>
      <FeaturedListings/>
      <PropertyTypes/>
      <WhyChooseUs/>
    </MainLayout>
  );
}