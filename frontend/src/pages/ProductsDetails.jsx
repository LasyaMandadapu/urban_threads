
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import Cookies from "js-cookie";
import api from "../api";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/api/products/${id}/`);
        setProduct(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load product details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!Cookies.get("access")) {
      alert("Please login to add products to your cart.");
      navigate("/login");
      return;
    }

    setAdding(true);
    setCartMessage("");

    try {
      await api.post("/api/cart/", {
        product_id: product.id,
        quantity: 1,
      });

      setCartMessage("Product added to cart successfully!");
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        setCartMessage("Unable to add product. Please try again.");
      }
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <h2 style={{ textAlign: "center", marginTop: "50px" }}>
        Loading product details...
      </h2>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h2>{error}</h2>
        <Link to="/products">Back to Products</Link>
      </div>
    );
  }

  if (!product) {
    return <h2>Product not found.</h2>;
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "1150px",
        margin: "0 auto",
        padding: "25px",
        boxSizing: "border-box",
      }}
    >
      <Link
        to="/products"
        style={{
          display: "inline-block",
          marginBottom: "25px",
          color: "#222",
          textDecoration: "none",
          fontWeight: "600",
        }}
      >
        ← Back to Products
      </Link>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 350px), 1fr))",
          gap: "40px",
          alignItems: "start",
        }}
      >
        {/* Product Image */}
        <div
          style={{
            width: "100%",
            aspectRatio: "1 / 1",
            backgroundColor: "#f5f5f5",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          <img
            src={product.imageUrl}
            alt={product.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>

        {/* Product Information */}
        <div
          style={{
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
          }}
        >
          <p style={{ color: "#777", fontSize: "15px" }}>
            {product.category}
          </p>

          <h1
            style={{
              fontSize: "clamp(28px, 3.5vw, 40px)",
              lineHeight: 1.2,
              margin: "12px 0",
              fontWeight: "700",
              overflowWrap: "break-word",
              wordBreak: "normal",
            }}
          >
            {product.title}
          </h1>

          <h3 style={{ color: "#555", margin: "12px 0" }}>
            Brand: {product.brand}
          </h3>

          <h2 style={{ fontSize: "28px", margin: "20px 0" }}>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </h2>

          <p style={{ color: "#666", margin: "8px 0" }}>
            Rating: {product.rating} ⭐
          </p>

          <p style={{ color: "#666", margin: "8px 0" }}>
            Total Reviews: {product.total_reviews}
          </p>

          <hr style={{ margin: "25px 0" }} />

          <h3>Product Information</h3>

          <div style={{ lineHeight: "2", color: "#555" }}>
            <p><strong>Category:</strong> {product.category}</p>
            <p><strong>Size:</strong> {product.size}</p>
            <p><strong>Colour:</strong> {product.colour}</p>
            <p>
              <strong>Availability:</strong>{" "}
              <span
                style={{
                  color:
                    product.availability === "In Stock"
                      ? "green"
                      : "red",
                }}
              >
                {product.availability}
              </span>
            </p>
          </div>

          <h3>Description</h3>

          <p style={{ lineHeight: "1.7", color: "#666" }}>
            {product.description || "No description available."}
          </p>

          {product.designer_note && (
            <>
              <h3>Designer Note</h3>
              <p style={{ lineHeight: "1.7", color: "#666" }}>
                {product.designer_note}
              </p>
            </>
          )}

          <button
            onClick={handleAddToCart}
            disabled={
              adding || product.availability !== "In Stock"
            }
            style={{
              width: "100%",
              padding: "15px",
              marginTop: "20px",
              backgroundColor: "#222",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "16px",
              cursor: "pointer",
              opacity:
                adding || product.availability !== "In Stock"
                  ? 0.6
                  : 1,
            }}
          >
            {adding
              ? "Adding..."
              : product.availability !== "In Stock"
              ? "Out of Stock"
              : "Add to Cart"}
          </button>

          {cartMessage && (
            <p
              style={{
                color: cartMessage.includes("successfully")
                  ? "green"
                  : "red",
                marginTop: "15px",
              }}
            >
              {cartMessage}
            </p>
          )}

          <Link
            to="/cart"
            style={{
              display: "block",
              textAlign: "center",
              marginTop: "18px",
              color: "#222",
            }}
          >
            View Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
