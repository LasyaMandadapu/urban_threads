
import { useState } from "react";
import { useNavigate } from "react-router";
import api from "../api";
import "./checkout.css";

function Checkout() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    payment_method: "COD",
    packaging: "STANDARD",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      await api.post("/api/orders/checkout/", formData);

      setSuccess(true);
      setMessage("Your order has been placed successfully!");

      setTimeout(() => {
        navigate("/my-orders");
      }, 1500);
    } catch (error) {
      setMessage(
        error.response?.data?.error ||
        "Checkout failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <p className="checkout-eyebrow">ALMOST THERE</p>
        <h1>Checkout</h1>
        <p>Complete your delivery details to place your order.</p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleCheckout}>
          <section className="checkout-section">
            <div className="checkout-section-heading">
              <span className="checkout-step">01</span>
              <div>
                <h2>Delivery Information</h2>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

            <div className="checkout-fields">
              <div className="checkout-field full-width">
                <label htmlFor="full_name">Full Name</label>
                <input
                  id="full_name"
                  name="full_name"
                  placeholder="Enter your full name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="address">Delivery Address</label>
                <textarea
                  id="address"
                  name="address"
                  placeholder="House number, street, area..."
                  value={formData.address}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  placeholder="City"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="state">State</label>
                <input
                  id="state"
                  name="state"
                  placeholder="State"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="pincode">Pincode</label>
                <input
                  id="pincode"
                  name="pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength="6"
                  placeholder="Enter 6-digit pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          <section className="checkout-section">
            <div className="checkout-section-heading">
              <span className="checkout-step">02</span>
              <div>
                <h2>Payment Method</h2>
                <p>Choose how you would like to pay.</p>
              </div>
            </div>

            <div className="checkout-options">
              <label
                className={`checkout-option ${
                  formData.payment_method === "COD" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="COD"
                  checked={formData.payment_method === "COD"}
                  onChange={handleChange}
                />
                <span className="option-icon">💵</span>
                <span className="option-content">
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives</small>
                </span>
              </label>

              <label
                className={`checkout-option ${
                  formData.payment_method === "CARD" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="CARD"
                  checked={formData.payment_method === "CARD"}
                  onChange={handleChange}
                />
                <span className="option-icon">💳</span>
                <span className="option-content">
                  <strong>Card</strong>
                  <small>Card payment option</small>
                </span>
              </label>
            </div>
          </section>

          <section className="checkout-section">
            <div className="checkout-section-heading">
              <span className="checkout-step">03</span>
              <div>
                <h2>Packaging Preference</h2>
                <p>Select your preferred packaging style.</p>
              </div>
            </div>

            <div className="checkout-options">
              <label
                className={`checkout-option ${
                  formData.packaging === "STANDARD" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="packaging"
                  value="STANDARD"
                  checked={formData.packaging === "STANDARD"}
                  onChange={handleChange}
                />
                <span className="option-icon">📦</span>
                <span className="option-content">
                  <strong>Standard Packaging</strong>
                  <small>Regular product packaging</small>
                </span>
              </label>

              <label
                className={`checkout-option ${
                  formData.packaging === "DISCREET" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="packaging"
                  value="DISCREET"
                  checked={formData.packaging === "DISCREET"}
                  onChange={handleChange}
                />
                <span className="option-icon">🎁</span>
                <span className="option-content">
                  <strong>Discreet Packaging</strong>
                  <small>Simple and discreet outer packaging</small>
                </span>
              </label>
            </div>
          </section>

          {message && (
            <div className={`checkout-message ${success ? "success" : "error"}`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            className="place-order-btn"
            disabled={loading}
          >
            {loading ? "Placing Your Order..." : "Place Order →"}
          </button>
        </form>

        <aside className="checkout-note">
          <h3>Shopping with Urban Threads</h3>
          <p>
            Thank you for choosing us. Please review your delivery details
            carefully before placing your order.
          </p>
          <div className="checkout-note-divider"></div>
          <p className="checkout-security">🔒 Your account and order details are protected.</p>
        </aside>
      </div>
    </div>
  );
}

export default Checkout;
