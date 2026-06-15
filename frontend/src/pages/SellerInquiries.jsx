import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiArrowLeft, FiMail, FiPhone } from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";
import {
  getSellerInquiries,
  updateInquiryStatus,
} from "../api/inquiryApi";
import { formatRand } from "../utilities/formatCurrency";
import { getImageUrl } from "../utilities/getImageUrl";

import "../styles/seller-inquiries.css";

const getStatusClass = (status) => {
  if (status === "New") return "status-new";
  if (status === "Read") return "status-read";
  if (status === "Responded") return "status-responded";
  return "status-closed";
};

export default function SellerInquiries() {
  const queryClient = useQueryClient();

  const {
    data: inquiries = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["seller-inquiries"],
    queryFn: getSellerInquiries,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ inquiryId, status }) =>
      updateInquiryStatus(inquiryId, status),
    onSuccess: () => {
      queryClient.invalidateQueries(["seller-inquiries"]);
    },
  });

  const newCount = inquiries.filter((inquiry) => inquiry.Status === "New").length;
  const readCount = inquiries.filter((inquiry) => inquiry.Status === "Read").length;
  const respondedCount = inquiries.filter(
    (inquiry) => inquiry.Status === "Responded"
  ).length;
  const closedCount = inquiries.filter(
    (inquiry) => inquiry.Status === "Closed"
  ).length;

  return (
    <MainLayout>
      <section className="seller-inquiries-page">
        <div className="container">
          <Link to="/seller/dashboard" className="seller-inquiries-back">
            <FiArrowLeft />
            Back to dashboard
          </Link>

          <div className="seller-inquiries-header">
            <div>
              <p className="section-label">Buyer Inquiries</p>
              <h1>Property Inquiries</h1>
              <p>
                View and manage messages from buyers interested in your listed
                properties.
              </p>
            </div>
          </div>

          <div className="inquiry-stats-grid">
            <div className="inquiry-stat-card">
              <span>New</span>
              <strong>{newCount}</strong>
            </div>

            <div className="inquiry-stat-card">
              <span>Read</span>
              <strong>{readCount}</strong>
            </div>

            <div className="inquiry-stat-card">
              <span>Responded</span>
              <strong>{respondedCount}</strong>
            </div>

            <div className="inquiry-stat-card">
              <span>Closed</span>
              <strong>{closedCount}</strong>
            </div>
          </div>

          {isLoading && (
            <div className="seller-inquiry-list">
              {[1, 2, 3].map((item) => (
                <div key={item} className="seller-inquiry-skeleton" />
              ))}
            </div>
          )}

          {isError && (
            <div className="seller-inquiry-message error">
              <h2>Could not load inquiries</h2>
              <p>{error.message}</p>
            </div>
          )}

          {!isLoading && !isError && inquiries.length === 0 && (
            <div className="seller-inquiry-message">
              <h2>No inquiries yet</h2>
              <p>
                Buyer inquiries will appear here once buyers contact you about
                your approved listings.
              </p>
            </div>
          )}

          {!isLoading && !isError && inquiries.length > 0 && (
            <div className="seller-inquiry-list">
              {inquiries.map((inquiry) => {
                const imageUrl = getImageUrl(inquiry.PrimaryImage);

                return (
                  <article
                    key={inquiry.InquiryID}
                    className="seller-inquiry-card"
                  >
                    <div className="seller-inquiry-image">
                      <img src={imageUrl} alt={inquiry.Title} />

                      <span
                        className={`inquiry-status ${getStatusClass(
                          inquiry.Status
                        )}`}
                      >
                        {inquiry.Status}
                      </span>
                    </div>

                    <div className="seller-inquiry-body">
                      <div className="seller-inquiry-top-row">
                        <div>
                          <h2>{inquiry.Title}</h2>
                          <p>{inquiry.Address}</p>
                        </div>

                        <strong>{formatRand(inquiry.Price)}</strong>
                      </div>

                      <div className="seller-inquiry-meta">
                        <span>{inquiry.PropertyType}</span>
                        <span>
                          Received{" "}
                          {new Date(inquiry.CreatedAt).toLocaleDateString(
                            "en-ZA",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </div>

                      <div className="buyer-contact-box">
                        <h3>Buyer Details</h3>

                        <p className="seller-response-note">
                        Use the buyer's contact details below to respond, then mark this inquiry as responded.
                        </p>
                          
                        <p>
                          {inquiry.FirstName} {inquiry.Surname}
                        </p>

                        <div className="buyer-contact-line">
                          <FiMail />
                          <span>{inquiry.Email || "Email unavailable"}</span>
                        </div>

                        <div className="buyer-contact-line">
                          <FiPhone />
                          <span>
                            {inquiry.PhoneNumber || "Phone unavailable"}
                          </span>
                        </div>
                      </div>

                      <div className="inquiry-message-box">
                        <h3>Message</h3>
                        <p>{inquiry.Message}</p>
                      </div>

                      <div className="seller-inquiry-actions">
                        <Link to={`/listings/${inquiry.ListingID}`}>
                          View Listing
                        </Link>

                        <button
                          type="button"
                          disabled={
                            updateStatusMutation.isPending ||
                            inquiry.Status === "Read"
                          }
                          onClick={() =>
                            updateStatusMutation.mutate({
                              inquiryId: inquiry.InquiryID,
                              status: "Read",
                            })
                          }
                        >
                          Mark Read
                        </button>

                        <button
                          type="button"
                          disabled={
                            updateStatusMutation.isPending ||
                            inquiry.Status === "Responded"
                          }
                          onClick={() =>
                            updateStatusMutation.mutate({
                              inquiryId: inquiry.InquiryID,
                              status: "Responded",
                            })
                          }
                        >
                          Mark Responded
                        </button>

                        <button
                          type="button"
                          className="close-inquiry-btn"
                          disabled={
                            updateStatusMutation.isPending ||
                            inquiry.Status === "Closed"
                          }
                          onClick={() =>
                            updateStatusMutation.mutate({
                              inquiryId: inquiry.InquiryID,
                              status: "Closed",
                            })
                          }
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}