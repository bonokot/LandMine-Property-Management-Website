import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Listings from "../pages/Listings";
import PropertyDetails from "../pages/PropertyDetails";
import Register from "../pages/Register";
import Login from "../pages/Login";
import ProtectedRoute from "./ProtectedRoutes";
import CreateListing from "../pages/CreateListing";
import SellerDashboard from "../pages/SellerDashboard";
import AdminDashboard from "../pages/AdminDashboard";
import AdminListingReview from "../pages/AdminListingReview";
import ListingRepresentation from "../pages/ListingRepresentation";
import BuyerDashboard from "../pages/BuyerDashboard";
import SellerInquiries from "../pages/SellerInquiries";
import EditListing from "../pages/EditListing";
import MockPaygate from "../pages/MockPaygate";
import AdminSettings from "../pages/AdminSettings";
import CompareProperties from "../pages/CompareProperties";
import RegisterAdmin from "../pages/RegisterAdmin";
import About from "../pages/About";
import Contact from "../pages/Contact";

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

      <Route path="/about" element={<About/>}/>
      <Route path="/contact" element={<Contact/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route
        path="/seller/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Seller"]}>
            <SellerDashboard/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/listings/create"
        element={
          <ProtectedRoute allowedRoles={["Seller"]}>
            <CreateListing/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <AdminDashboard/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/listings/:id/review"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <AdminListingReview/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/listings/representation"
        element={
          <ProtectedRoute allowedRoles={["Seller"]}>
            <ListingRepresentation/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/buyer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Buyer"]}>
            <BuyerDashboard/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/inquiries"
        element={
          <ProtectedRoute allowedRoles={["Seller"]}>
            <SellerInquiries/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/listings/:id/edit"
        element={
          <ProtectedRoute allowedRoles={["Seller"]}>
            <EditListing/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/payments/:paymentId/pay"
        element={
          <ProtectedRoute allowedRoles={["Seller"]}>
            <MockPaygate/>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <AdminSettings/>
          </ProtectedRoute>
        }
      />
      <Route path="/compare" element={<CompareProperties/>}/>
      <Route
        path="/admin/register-admin"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <RegisterAdmin/>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}