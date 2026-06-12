import SearchBar from "../property/SearchBar";
import heroImage from "../../assets/images/hero_image.jpg";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${heroImage})`,
        }}
      />

      <div className="absolute inset-0 bg-black/55" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        <p className="text-white/90 uppercase tracking-[0.3em] text-sm mb-4">
          Premium Property Search
        </p>

        <h1 className="text-white text-4xl md:text-7xl font-bold mb-6 leading-tight">
          Find Your Perfect Property
        </h1>

        <p className="text-white/90 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
          Discover houses, apartments, townhouses and land across South Africa.
        </p>

        <SearchBar />
      </div>
    </section>
  );
}