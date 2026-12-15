
import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api";
import "./sellerdashboard.css";

function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [stats, setStats] = useState({
    total_products: 0,
    total_orders: 0,
    pending_orders: 0,
    total_sales: "0.00",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const [productResponse, orderResponse, statsResponse] =
        await Promise.all([
          api.get("/api/seller/products/"),
          api.get("/api/seller/orders/"),
          api.get("/api/seller/dashboard-stats/"),
        ]);

      setProducts(productResponse.data.results || productResponse.data);
      setOrders(orderResponse.data);
      setStats(statsResponse.data);
      setError("");
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(
        "Unable to load seller dashboard. Please login as a seller."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleDelete = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete(`/api/seller/products/${productId}/`);
      alert("Product deleted successfully!");
      await fetchDashboard();
    } catch (err) {
      alert("Unable to delete product.");
    }
  };

  const updateOrderStatus = async (itemId, newStatus) => {
    try {
      setUpdatingOrder(itemId);

      await api.patch(
        `/api/seller/orders/${itemId}/status/`,
        { status: newStatus }
      );

      alert("Order status updated successfully!");
      await fetchDashboard();
    } catch (err) {
      alert("Unable to update order status.");
    } finally {
      setUpdatingOrder(null);
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) {
    return (
      <div className="seller-dashboard-message">
        <div className="seller-loader"></div>
        <p>Loading seller dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="seller-dashboard-message">
        <h2>{error}</h2>
      </div>
    );
  }

  return (
    <div className="seller-dashboard">
      <div className="seller-dashboard-header">
        <div>
          <p className="seller-eyebrow">SELLER WORKSPACE</p>
          <h1>Seller Dashboard</h1>
          <p>Manage your products, orders and store performance.</p>
        </div>

        <Link to="/seller/add-product" className="add-product-btn">
          + Add New Product
        </Link>
      </div>

      <section className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-card-icon">📦</div>
          <div>
            <span>Total Products</span>
            <h2>{stats.total_products}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">🛍️</div>
          <div>
            <span>Total Orders</span>
            <h2>{stats.total_orders}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">⏳</div>
          <div>
            <span>Pending Orders</span>
            <h2>{stats.pending_orders}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon">₹</div>
          <div>
            <span>Total Sales</span>
            <h2>
              ₹{Number(stats.total_sales).toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>
        </div>
      </section>

      <section className="seller-section">
        <div className="seller-section-header">
          <div>
            <h2>My Products</h2>
            <p>Manage the products listed in your store.</p>
          </div>
          <span className="section-count">{products.length} Products</span>
        </div>

        {products.length === 0 ? (
          <div className="seller-empty-state">
            <span>🛍️</span>
            <h3>No products yet</h3>
            <p>Add your first product to start selling.</p>
            <Link to="/seller/add-product" className="add-product-btn">
              Add Product
            </Link>
          </div>
        ) : (
          <div className="seller-product-grid">
            {products.map((product) => (
              <article className="seller-product-card" key={product.id}>
                <div className="seller-product-image">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                  />
                  <span
                    className={`availability-badge ${
                      product.availability === "In Stock"
                        ? "in-stock"
                        : "out-stock"
                    }`}
                  >
                    {product.availability}
                  </span>
                </div>

                <div className="seller-product-details">
                  <p className="seller-product-brand">{product.brand}</p>
                  <h3>{product.title}</h3>
                  <p className="seller-product-price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                  <div className="seller-product-actions">
                    <Link
                      to={`/seller/edit-product/${product.id}`}
                      className="edit-product-btn"
                    >
                      Edit
                    </Link>

                    <button
                      type="button"
                      className="delete-product-btn"
                      onClick={() => handleDelete(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="seller-section">
        <div className="seller-section-header">
          <div>
            <h2>Customer Orders</h2>
            <p>View orders containing your products and update their status.</p>
          </div>
          <span className="section-count">{orders.length} Orders</span>
        </div>

        {orders.length === 0 ? (
          <div className="seller-empty-state">
            <span>📋</span>
            <h3>No customer orders yet</h3>
            <p>Orders for your products will appear here.</p>
          </div>
        ) : (
          <div className="seller-orders-list">
            {orders.map((order) => (
              <article className="seller-order-card" key={order.id}>
                <div className="seller-order-product">
                  {order.product_image && (
                    <div className="seller-order-image">
                      <img
                        src={order.product_image}
                        alt={order.product_title}
                      />
                    </div>
                  )}

                  <div>
                    <h3>{order.product_title}</h3>
                    <p>Quantity: {order.quantity}</p>
                    <p>
                      Price: ₹{Number(order.price).toLocaleString("en-IN")}
                    </p>
                    <span
                      className={`seller-order-status status-${order.status}`}
                    >
                      {formatStatus(order.status)}
                    </span>
                  </div>
                </div>

                <div className="seller-order-update">
                  <label htmlFor={`order-status-${order.id}`}>
                    Update Status
                  </label>

                  <select
                    id={`order-status-${order.id}`}
                    value={order.status}
                    disabled={updatingOrder === order.id}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value)
                    }
                  >
                    <option value="placed">Placed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default SellerDashboard;
