import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { FiArrowLeft, FiCreditCard, FiLock } from "react-icons/fi";

import MainLayout from "../layouts/MainLayout";
import { getPaymentById, payPayment } from "../api/paymentApi";
import { formatRand } from "../utilities/formatCurrency";

import "../styles/mock-paygate.css";

const onlyDigits = (value) => value.replace(/\D/g, "");

const formatCardNumber = (value) => {
  const digits = onlyDigits(value).slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
};

const formatExpiry = (value) => {
  const digits = onlyDigits(value).slice(0, 4);

  if (digits.length <= 2) return digits;

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

export default function MockPaygate() {
  const { paymentId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    cardholderName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const {
    data: payment,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["payment", paymentId],
    queryFn: () => getPaymentById(paymentId),
    enabled: Boolean(paymentId),
  });

  const paymentMutation = useMutation({
    mutationFn: () => payPayment(paymentId),
    onSuccess: () => {
      navigate("/seller/dashboard");
    },
    onError: (err) => {
      setIsValidating(false);
      setErrorMessage(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Payment could not be completed."
      );
    },
  });

  const cardBrand = useMemo(() => {
    const digits = onlyDigits(form.cardNumber);

    if (digits.startsWith("4")) return "Visa";
    if (digits.startsWith("5")) return "Mastercard";

    return "Card";
  }, [form.cardNumber]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setErrorMessage("");

    if (name === "cardNumber") {
      setForm((previous) => ({
        ...previous,
        cardNumber: formatCardNumber(value),
      }));
      return;
    }

    if (name === "expiry") {
      setForm((previous) => ({
        ...previous,
        expiry: formatExpiry(value),
      }));
      return;
    }

    if (name === "cvv") {
      setForm((previous) => ({
        ...previous,
        cvv: onlyDigits(value).slice(0, 3),
      }));
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validatePaymentForm = () => {
    if (!form.cardholderName.trim()) {
      return "Cardholder name is required.";
    }

    if (onlyDigits(form.cardNumber).length !== 16) {
      return "Card number must be 16 digits.";
    }

    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) {
      return "Expiry date must be in MM/YY format.";
    }

    const [monthText] = form.expiry.split("/");
    const month = Number(monthText);

    if (month < 1 || month > 12) {
      return "Expiry month must be between 01 and 12.";
    }

    if (form.cvv.length !== 3) {
      return "CVV must be 3 digits.";
    }

    return "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationError = validatePaymentForm();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage("");
    setIsValidating(true);

    setTimeout(() => {
      paymentMutation.mutate();
    }, 1200);
  };

  if (isLoading) {
    return (
      <MainLayout>
        <section className="mock-paygate-page">
          <div className="container">
            <div className="mock-paygate-message">
              <h2>Loading payment...</h2>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  if (isError) {
    return (
      <MainLayout>
        <section className="mock-paygate-page">
          <div className="container">
            <div className="mock-paygate-message error">
              <h2>Could not load payment</h2>
              <p>
                {error.response?.data?.error ||
                  error.message ||
                  "Something went wrong."}
              </p>

              <Link to="/seller/dashboard">Back to Dashboard</Link>
            </div>
          </div>
        </section>
      </MainLayout>
    );
  }

  const isPaid = payment?.PaymentStatus === "Paid";

  return (
    <MainLayout>
      <section className="mock-paygate-page">
        <div className="container">
          <Link to="/seller/dashboard" className="mock-paygate-back">
            <FiArrowLeft />
            Back to dashboard
          </Link>

          <div className="mock-paygate-layout">
            <div className="mock-paygate-summary">
              <p className="section-label">Mock Paygate</p>
              <h1>Complete Listing Payment</h1>

              <p>
                This is a simulated payment screen for testing the LandMine
                payment flow. No real money will be charged.
              </p>

              <div className="payment-summary-card">
                <h2>{payment.Title}</h2>
                <p>{payment.Address}</p>

                <div className="payment-summary-row">
                  <span>Listing Tier</span>
                  <strong>{payment.TierName}</strong>
                </div>

                <div className="payment-summary-row">
                  <span>Amount</span>
                  <strong>{formatRand(payment.Amount)}</strong>
                </div>

                <div className="payment-summary-row">
                  <span>Status</span>
                  <strong>{payment.PaymentStatus}</strong>
                </div>
              </div>
            </div>

            <div className="mock-card-panel">
              {isPaid ? (
                <div className="already-paid-box">
                  <h2>Payment already completed</h2>
                  <p>
                    This listing payment has already been marked as paid.
                  </p>

                  <Link to="/seller/dashboard">Return to Dashboard</Link>
                </div>
              ) : (
                <>
                  <div className="secure-payment-heading">
                    <FiLock />
                    <span>Secure Mock Payment</span>
                  </div>

                  {errorMessage && (
                    <div className="mock-paygate-alert">{errorMessage}</div>
                  )}

                  <form onSubmit={handleSubmit} className="mock-payment-form">
                    <div className="mock-card-preview">
                      <div>
                        <span>{cardBrand}</span>
                        <FiCreditCard />
                      </div>

                      <strong>
                        {form.cardNumber || "0000 0000 0000 0000"}
                      </strong>

                      <p>
                        {form.cardholderName || "CARDHOLDER NAME"} ·{" "}
                        {form.expiry || "MM/YY"}
                      </p>
                    </div>

                    <div className="mock-form-group">
                      <label>Cardholder Name</label>
                      <input
                        name="cardholderName"
                        value={form.cardholderName}
                        onChange={handleChange}
                        placeholder="Thapelo Bonoko"
                      />
                    </div>

                    <div className="mock-form-group">
                      <label>Card Number</label>
                      <input
                        name="cardNumber"
                        value={form.cardNumber}
                        onChange={handleChange}
                        placeholder="4242 4242 4242 4242"
                        inputMode="numeric"
                      />
                    </div>

                    <div className="mock-form-row">
                      <div className="mock-form-group">
                        <label>Expiry</label>
                        <input
                          name="expiry"
                          value={form.expiry}
                          onChange={handleChange}
                          placeholder="12/28"
                          inputMode="numeric"
                        />
                      </div>

                      <div className="mock-form-group">
                        <label>CVV</label>
                        <input
                          name="cvv"
                          value={form.cvv}
                          onChange={handleChange}
                          placeholder="123"
                          inputMode="numeric"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isValidating || paymentMutation.isPending}
                    >
                      {isValidating || paymentMutation.isPending
                        ? "Validating Payment..."
                        : `Pay ${formatRand(payment.Amount)}`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}