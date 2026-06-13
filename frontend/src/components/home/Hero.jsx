import SearchBar from "../property/SearchBar";
import heroImage from "../../assets/images/hero_image.jpg";
import "../../styles/hero.css";

export default function Hero() {
  return (
    <section className="hero">
      <div
        className="hero-background"
        style={{ backgroundImage: `url(${heroImage})` }}
      />

      <div className="hero-overlay" />

      <div className="container hero-content">
        <p className="hero-label">Premium Property Search</p>

        <h1>Find Your Perfect Property</h1>

        <p className="hero-description">
          Discover houses, apartments, townhouses and land across South Africa.
        </p>

        <SearchBar />
      </div>
    </section>
  );
}