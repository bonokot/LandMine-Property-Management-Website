import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Listings from "../pages/Listings";
import PropertyDetails from "../pages/PropertyDetails";
import Register from "../pages/Register";
import Login from "../pages/Login";

function PlaceholderPage({ title }) {
  return (
    <div className="placeholder-page">
      <div className="container placeholder-card">
        <h1>{title}</h1>
        <p>This webpage is still under construction.</p>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/listings" element={<Listings/>}/>
      <Route path="/listings/:id" element={<PropertyDetails/>}/>

      <Route path="/about" element={<PlaceholderPage title="About LandMine"/>}/>
      <Route path="/contact" element={<PlaceholderPage title="Contact Us"/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
    </Routes>
  );
}