import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

//set up the layout
export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}