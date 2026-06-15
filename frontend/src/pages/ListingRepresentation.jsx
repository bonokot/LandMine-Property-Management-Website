import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";

import MainLayout from "../layouts/MainLayout";
import {
  getAllAgencies,
  selectListingRepresentation,
} from "../api/listingApi";

import "../styles/listing-representation.css";

export default function ListingRepresentation() {
  const navigate = useNavigate();

  const [listingMethod, setListingMethod] = useState("independent");
  const [selectedAgencyId, setSelectedAgencyId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const {
    data: agencies = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["all-agencies"],
    queryFn: getAllAgencies,
  });

  const representationMutation = useMutation({
    mutationFn: selectListingRepresentation,
    onSuccess: (data) => {
      sessionStorage.setItem(
        "landmine_listing_representation",
        JSON.stringify({
          listingMethod: data.listingMethod,
          AgencyID: data.AgencyID,
          agency: data.agency || null,
        })
      );

      navigate("/seller/listings/create");
    },
    onError: (err) => {
      setErrorMessage(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not continue."
      );
    },
  });

  const handleContinue = () => {
    setErrorMessage("");

    if (listingMethod === "agency" && !selectedAgencyId) {
      setErrorMessage("Please select an agency or choose to list independently.");
      return;
    }

    representationMutation.mutate({
      listingMethod,
      AgencyID: listingMethod === "agency" ? selectedAgencyId : null,
    });
  };

  return (
    <MainLayout>
      <section className="listing-representation-page">
        <div className="container">
          <div className="representation-header">
            <p className="section-label">New Listing</p>
            <h1>How would you like to list this property?</h1>
            <p>
              Choose whether you want to list privately or through one of the
              available agencies.
            </p>
          </div>

          {errorMessage && (
            <div className="representation-error">{errorMessage}</div>
          )}

          {isError && (
            <div className="representation-error">{error.message}</div>
          )}

          <div className="representation-options">
            <button
              type="button"
              className={
                listingMethod === "independent"
                  ? "representation-option active"
                  : "representation-option"
              }
              onClick={() => {
                setListingMethod("independent");
                setSelectedAgencyId("");
              }}
            >
              <h2>List Independently</h2>
              <p>
                The listing will be connected directly to your seller account
                without agency representation.
              </p>
            </button>

            <button
              type="button"
              className={
                listingMethod === "agency"
                  ? "representation-option active"
                  : "representation-option"
              }
              onClick={() => setListingMethod("agency")}
            >
              <h2>List With Agency</h2>
              <p>
                Choose an agency to represent the listing. The agency will be
                attached to the property details.
              </p>
            </button>
          </div>

          {listingMethod === "agency" && (
            <div className="agency-selection-panel">
              <h2>Select an Agency</h2>

              {isLoading && <p>Loading agencies...</p>}

              {!isLoading && agencies.length === 0 && (
                <p>No agencies are currently available.</p>
              )}

              {!isLoading && agencies.length > 0 && (
                <div className="agency-grid">
                  {agencies.map((agency) => (
                    <button
                      type="button"
                      key={agency.AgencyID}
                      className={
                        Number(selectedAgencyId) === Number(agency.AgencyID)
                          ? "agency-card active"
                          : "agency-card"
                      }
                      onClick={() => setSelectedAgencyId(agency.AgencyID)}
                    >
                      <h3>{agency.Name}</h3>
                      <p>{agency.Description}</p>
                      <span>{agency.ContactInfo}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="representation-actions">
            <button
              type="button"
              className="continue-listing-btn"
              onClick={handleContinue}
              disabled={representationMutation.isPending}
            >
              {representationMutation.isPending
                ? "Saving..."
                : "Continue to Listing Details"}
            </button>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}