import "../../styles/footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <h3>LandMine</h3>
        <p>Helping buyers and sellers connect through trusted property listings.</p>
        <p className="footer-copy">
          © {new Date().getFullYear()} LandMine. All rights reserved.
        </p>
      </div>
    </footer>
  );
}