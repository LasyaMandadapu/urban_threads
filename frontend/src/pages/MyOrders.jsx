
import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/api/orders/my-orders/");
        setOrders(response.data);
      } catch (err) {
        setError("Unable to load orders. Please login again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) {
    return (
      <div className="orders-message">
        <div className="orders-loader"></div>
        <p>Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-message">
        <h2>{error}</h2>
        <Link to="/products" className="orders-primary-btn">
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="empty-orders">
        <div className="empty-orders-icon">📦</div>
        <h1>No Orders Yet</h1>
        <p>You haven't placed any orders. Start exploring our collection!</p>
        <Link to="/products" className="orders-primary-btn">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="orders-header">
        <div>
          <p className="orders-eyebrow">YOUR PURCHASES</p>
          <h1>My Orders</h1>
          <p>Track and manage your Urban Threads purchases.</p>
        </div>

        <span className="orders-count">
          {orders.length} {orders.length === 1 ? "Order" : "Orders"}
        </span>
      </div>

      <div className="orders-list">
        {orders.map((order) => (
          <article className="order-card" key={order.id}>
            <div className="order-card-header">
              <div>
                <span className="order-label">ORDER NUMBER</span>
                <h3>{order.order_number}</h3>
                <p className="order-date">
                  Placed on {formatDate(order.created_at)}
                </p>
              </div>

              <span
                className={`order-status status-${order.status || "unknown"}`}
              >
                {formatStatus(order.status)}
              </span>
            </div>

            <div className="order-info-grid">
              <div className="order-info">
                <span>Payment Method</span>
                <strong>
                  {order.payment_method === "COD"
                    ? "Cash on Delivery"
                    : order.payment_method === "CARD"
                    ? "Card"
                    : order.payment_method}
                </strong>
              </div>

              <div className="order-info">
                <span>Packaging</span>
                <strong>
                  {order.packaging === "STANDARD"
                    ? "Standard Packaging"
                    : order.packaging === "DISCREET"
                    ? "Discreet Packaging"
                    : order.packaging}
                </strong>
              </div>

              <div className="order-info">
                <span>Delivery Address</span>
                <strong>
                  {order.address}, {order.city}, {order.state} - {order.pincode}
                </strong>
              </div>

              <div className="order-info">
                <span>Order Total</span>
                <strong className="order-total">
                  ₹{Number(order.total_price).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </strong>
              </div>
            </div>

            <div className="ordered-products">
              <h4>Ordered Products ({order.items.length})</h4>

              {order.items.map((item) => (
                <div className="ordered-item" key={item.id}>
                  <div className="ordered-item-image">
                    <img
                      src={item.product_image}
                      alt={item.product_title}
                    />
                  </div>

                  <div className="ordered-item-details">
                    <h5>{item.product_title}</h5>
                    <p>Brand: {item.product_brand}</p>
                    <p>Quantity: {item.quantity}</p>
                    <p>
                      Price: ₹
                      {Number(item.price).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>

                  <div className="ordered-item-status">
                    <span>Item Status</span>
                    <strong
                      className={`item-status status-${item.status || "unknown"}`}
                    >
                      {formatStatus(item.status)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="orders-footer">
        <Link to="/products" className="continue-orders-link">
          ← Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default MyOrders;
