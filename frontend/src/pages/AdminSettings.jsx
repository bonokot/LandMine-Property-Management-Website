import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiArrowLeft, FiEdit2, FiSave, FiX } from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";
import { getAdminListingTiers, updateAdminListingTier } from "../api/adminApi";
import { formatRand } from "../utilities/formatCurrency";

import "../styles/admin-settings.css";

export default function AdminSettings() {
  const queryClient = useQueryClient();

  const [editingTierId, setEditingTierId] = useState(null);
  const [formData, setFormData] = useState({});
  const [errorMessage, setErrorMessage] = useState("");

  const {
    data: tiers = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-listing-tiers"],
    queryFn: getAdminListingTiers,
  });

  const updateMutation = useMutation({
    mutationFn: ({ tierId, tierData }) =>
      updateAdminListingTier(tierId, tierData),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-listing-tiers"]);
      setEditingTierId(null);
      setFormData({});
      setErrorMessage("");
    },
    onError: (err) => {
      setErrorMessage(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Could not update listing tier."
      );
    },
  });

  const startEditing = (tier) => {
    setEditingTierId(tier.TierID);
    setErrorMessage("");

    setFormData({
      Name: tier.Name,
      Price: tier.Price,
      Duration: tier.Duration,
      Featured: Boolean(tier.Featured),
    });
  };

  const cancelEditing = () => {
    setEditingTierId(null);
    setFormData({});
    setErrorMessage("");
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = (tierId) => {
    setErrorMessage("");

    updateMutation.mutate({
      tierId,
      tierData: {
        ...formData,
        Price: Number(formData.Price),
        Duration: Number(formData.Duration),
      },
    });
  };

  return (
    <MainLayout>
      <section className="admin-settings-page">
        <div className="container">
          <Link to="/admin/dashboard" className="admin-settings-back">
            <FiArrowLeft />
            Back to dashboard
          </Link>

          <div className="admin-settings-header">
            <div>
              <p className="section-label">Admin Settings</p>
              <h1>System Settings</h1>
              <p>
                Manage listing tier names, pricing, duration, and featured
                status.
              </p>
            </div>
          </div>

          {errorMessage && (
            <div className="admin-settings-alert">{errorMessage}</div>
          )}

          {isLoading && (
            <div className="admin-settings-card">
              <p>Loading listing tiers...</p>
            </div>
          )}

          {isError && (
            <div className="admin-settings-card error">
              <h2>Could not load settings</h2>
              <p>
                {error.response?.data?.error ||
                  error.message ||
                  "Something went wrong."}
              </p>
            </div>
          )}

          {!isLoading && !isError && (
            <div className="admin-settings-card">
              <div className="admin-settings-card-header">
                <div>
                  <h2>Listing Tiers</h2>
                  <p>
                    These tiers determine how much sellers pay and how long a
                    listing stays active.
                  </p>
                </div>
              </div>

              <div className="admin-tier-table-wrapper">
                <table className="admin-tier-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Price</th>
                      <th>Duration</th>
                      <th>Featured</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {tiers.map((tier) => {
                      const isEditing = editingTierId === tier.TierID;

                      return (
                        <tr key={tier.TierID}>
                          <td>
                            {isEditing ? (
                              <input
                                name="Name"
                                value={formData.Name}
                                onChange={handleChange}
                              />
                            ) : (
                              <strong>{tier.Name}</strong>
                            )}
                          </td>

                          <td>
                            {isEditing ? (
                              <input
                                name="Price"
                                type="number"
                                min="0"
                                value={formData.Price}
                                onChange={handleChange}
                              />
                            ) : (
                              formatRand(tier.Price)
                            )}
                          </td>

                          <td>
                            {isEditing ? (
                              <input
                                name="Duration"
                                type="number"
                                min="1"
                                value={formData.Duration}
                                onChange={handleChange}
                              />
                            ) : (
                              `${tier.Duration} days`
                            )}
                          </td>

                          <td>
                            {isEditing ? (
                              <label className="admin-settings-checkbox">
                                <input
                                  name="Featured"
                                  type="checkbox"
                                  checked={formData.Featured}
                                  onChange={handleChange}
                                />
                                Featured
                              </label>
                            ) : tier.Featured ? (
                              <span className="settings-badge featured">
                                Yes
                              </span>
                            ) : (
                              <span className="settings-badge muted">No</span>
                            )}
                          </td>

                          <td>
                            {isEditing ? (
                              <div className="admin-tier-actions">
                                <button
                                  type="button"
                                  className="save-tier-btn"
                                  disabled={updateMutation.isPending}
                                  onClick={() => handleSave(tier.TierID)}
                                >
                                  <FiSave />
                                  Save
                                </button>

                                <button
                                  type="button"
                                  className="cancel-tier-btn"
                                  onClick={cancelEditing}
                                >
                                  <FiX />
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="edit-tier-btn"
                                onClick={() => startEditing(tier)}
                              >
                                <FiEdit2 />
                                Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}