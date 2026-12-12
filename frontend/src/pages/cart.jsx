
import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api";
import "./cart.css";

function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingItem, setUpdatingItem] = useState(null);

  const fetchCart = async () => {
    try {
      setError("");
      const response = await api.get("/api/cart/");
      setCart(response.data);
    } catch (err) {
      setError("Unable to load cart. Please login.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      setUpdatingItem(itemId);

      await api.patch("/api/cart/", {
        item_id: itemId,
        quantity: newQuantity,
      });

      await fetchCart();
    } catch (err) {
      setError("Unable to update quantity. Please try again.");
    } finally {
      setUpdatingItem(null);
    }
  };

  const handleRemove = async (itemId) => {
    try {
      setError("");
      await api.delete("/api/cart/", {
        data: { item_id: itemId },
      });
      await fetchCart();
    } catch (err) {
      setError("Unable to remove product.");
    }
  };

  if (loading) {
    return (
      <div className="cart-message">
        <div className="cart-loader"></div>
        <p>Loading your cart...</p>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="cart-message">
        <h2>{error}</h2>
        <Link to="/products" className="cart-primary-btn">
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-cart">
        <div className="empty-cart-icon">🛍️</div>
        <h1>Your Cart is Empty</h1>
        <p>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="cart-primary-btn">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const totalPrice = cart.items.reduce(
    (total, item) =>
      total + Number(item.product_price) * item.quantity,
    0
  );

  return (
    <div className="cart-page">
      <div className="cart-header">
        <div>
          <p className="cart-eyebrow">YOUR SHOPPING BAG</p>
          <h1>My Shopping Cart</h1>
          <p className="cart-subtitle">
            Review your selected items before checkout.
          </p>
        </div>
        <span className="cart-item-count">
          {cart.items.length} {cart.items.length === 1 ? "Item" : "Items"}
        </span>
      </div>

      {error && <div className="cart-error">{error}</div>}

      <div className="cart-layout">
        <section className="cart-items-section">
          <h2 className="cart-section-title">Shopping Items</h2>

          {cart.items.map((item) => (
            <div className="cart-item" key={item.id}>
              <div className="cart-item-image">
                <img
                  src={item.product_image}
                  alt={item.product_title}
                />
              </div>

              <div className="cart-item-details">
                <h3>{item.product_title}</h3>

                <p className="cart-item-price">
                  ₹{Number(item.product_price).toLocaleString("en-IN")}
                </p>

                <div className="cart-item-actions">
                  <div className="quantity-control">
                    <button
                      type="button"
                      disabled={
                        updatingItem === item.id || item.quantity <= 1
                      }
                      onClick={() =>
                        handleQuantityChange(item.id, item.quantity - 1)
                      }
                    >
                      −
                    </button>

                    <span>
                      {updatingItem === item.id ? "..." : item.quantity}
                    </span>

                    <button
                      type="button"
                      disabled={updatingItem === item.id}
                      onClick={() =>
                        handleQuantityChange(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => handleRemove(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="cart-item-subtotal">
                <span>Subtotal</span>
                <strong>
                  ₹
                  {(
                    Number(item.product_price) * item.quantity
                  ).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </strong>
              </div>
            </div>
          ))}

          <Link to="/products" className="continue-shopping-link">
            ← Continue Shopping
          </Link>
        </section>

        <aside className="order-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Products</span>
            <span>{cart.items.length}</span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>
              ₹{totalPrice.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <span className="free-shipping">Calculated at checkout</span>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-total">
            <span>Total</span>
            <strong>
              ₹{totalPrice.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>

          <Link to="/checkout" className="checkout-btn">
            Proceed to Checkout →
          </Link>

          <p className="secure-checkout">🔒 Secure checkout</p>
        </aside>
      </div>
    </div>
  );
}

export default Cart;
