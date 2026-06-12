export default function Footer() {
  return (
    <footer className="bg-[#5B4E41] text-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center">
          © {new Date().getFullYear()} LandMine. All rights reserved.
        </p>
      </div>
    </footer>
  );
}