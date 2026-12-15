
import { useState } from "react";
import { useNavigate } from "react-router";
import api from "../api";
import "./AddProducts.css";

function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    brand: "",
    size: "M",
    colour: "",
    category: "Men",
    price: "",
    imageUrl: "",
    rating: "0",
    total_reviews: "0",
    description: "",
    availability: "In Stock",
    designer_note: "",
    is_designer: false,
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      await api.post("/api/seller/products/", {
        ...formData,
        price: Number(formData.price),
        rating: Number(formData.rating),
        total_reviews: Number(formData.total_reviews),
      });

      setMessage("Product added successfully! Redirecting to dashboard...");
      setMessageType("success");

      setTimeout(() => {
        navigate("/seller/dashboard");
      }, 1500);
    } catch (error) {
      console.error("Add Product Error:", error);

      const errorData = error.response?.data;

      const errorMessage = errorData
        ? typeof errorData === "string"
          ? errorData
          : Object.entries(errorData)
              .map(([field, errors]) =>
                `${field}: ${
                  Array.isArray(errors) ? errors.join(", ") : errors
                }`
              )
              .join(" | ")
        : error.message || "Something went wrong. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">
      <div className="add-product-container">

        {/* Page Heading */}
        <div className="add-product-heading">
          <div>
            <span className="add-product-eyebrow">SELLER WORKSPACE</span>
            <h1>Add New Product</h1>
            <p>
              Add a new item to your collection and make it available
              to your customers.
            </p>
          </div>

          <button
            type="button"
            className="back-dashboard-btn"
            onClick={() => navigate("/seller/dashboard")}
          >
            ← Back to Dashboard
          </button>
        </div>

        <form onSubmit={handleSubmit} className="add-product-form">

          {/* Basic Information */}
          <section className="product-form-section">
            <div className="section-heading">
              <div className="section-icon">01</div>
              <div>
                <h2>Basic Information</h2>
                <p>Enter the main details of your product.</p>
              </div>
            </div>

            <div className="product-form-grid">
              <div className="form-group">
                <label htmlFor="title">Product Title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  placeholder="e.g. Classic Cotton Shirt"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="brand">Brand *</label>
                <input
                  id="brand"
                  name="brand"
                  type="text"
                  placeholder="Enter brand name"
                  value={formData.brand}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  {["Men", "Women", "Footwear", "Accessories", "Kids"].map(
                    (category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="size">Available Size *</label>
                <select
                  id="size"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                >
                  {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="colour">Colour *</label>
                <input
                  id="colour"
                  name="colour"
                  type="text"
                  placeholder="e.g. Black, Navy Blue"
                  value={formData.colour}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="price">Price (₹) *</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  placeholder="Enter product price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>
            </div>
          </section>

          {/* Product Image */}
          <section className="product-form-section">
            <div className="section-heading">
              <div className="section-icon">02</div>
              <div>
                <h2>Product Image</h2>
                <p>Add a product image using its image URL.</p>
              </div>
            </div>

            <div className="image-form-layout">
              <div className="form-group image-url-field">
                <label htmlFor="imageUrl">Image URL *</label>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  type="url"
                  placeholder="https://example.com/product-image.jpg"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  required
                />
                <small>
                  Paste a direct image URL. Make sure the image is publicly accessible.
                </small>
              </div>

              <div className="product-image-preview">
                {formData.imageUrl ? (
                  <img
                    src={formData.imageUrl}
                    alt="Product preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    onLoad={(e) => {
                      e.currentTarget.style.display = "block";
                    }}
                  />
                ) : (
                  <div className="image-placeholder">
                    <span>＋</span>
                    <p>Image Preview</p>
                    <small>Your product image will appear here</small>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="product-form-section">
            <div className="section-heading">
              <div className="section-icon">03</div>
              <div>
                <h2>Product Description</h2>
                <p>Tell customers what makes this product special.</p>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows="5"
                placeholder="Describe the fabric, design, fit, features and other product details..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </section>

          {/* Inventory */}
          <section className="product-form-section">
            <div className="section-heading">
              <div className="section-icon">04</div>
              <div>
                <h2>Inventory & Availability</h2>
                <p>Manage the availability status of your product.</p>
              </div>
            </div>

            <div className="product-form-grid">
              <div className="form-group">
                <label htmlFor="availability">Availability</label>
                <select
                  id="availability"
                  name="availability"
                  value={formData.availability}
                  onChange={handleChange}
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="rating">Initial Rating</label>
                <input
                  id="rating"
                  name="rating"
                  type="number"
                  value={formData.rating}
                  onChange={handleChange}
                  min="0"
                  max="9.9"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="total_reviews">Total Reviews</label>
                <input
                  id="total_reviews"
                  name="total_reviews"
                  type="number"
                  value={formData.total_reviews}
                  onChange={handleChange}
                  min="0"
                />
              </div>
            </div>
          </section>

          {/* Designer Line */}
          <section className="designer-product-section">
            <div className="designer-section-content">
              <span className="designer-label">EXCLUSIVE COLLECTION</span>
              <h2>Designer Line</h2>
              <p>
                Highlight this product in your exclusive Designer Line
                collection.
              </p>

              <div className="designer-note-field form-group">
                <label htmlFor="designer_note">
                  Designer Note <span>(Optional)</span>
                </label>
                <textarea
                  id="designer_note"
                  name="designer_note"
                  rows="3"
                  placeholder="Share the inspiration or unique details behind this design..."
                  value={formData.designer_note}
                  onChange={handleChange}
                />
              </div>

              <label className="designer-checkbox">
                <input
                  type="checkbox"
                  name="is_designer"
                  checked={formData.is_designer}
                  onChange={handleChange}
                />
                <span className="custom-checkbox"></span>
                <span>
                  <strong>Include in Designer Line</strong>
                  <small>Feature this product in the exclusive collection.</small>
                </span>
              </label>
            </div>
          </section>

          {/* Message */}
          {message && (
            <div className={`product-form-message ${messageType}`}>
              {messageType === "success" ? "✓ " : "⚠ "}
              {message}
            </div>
          )}

          {/* Submit */}
          <div className="product-form-footer">
            <p>* Required fields</p>

            <div className="product-form-actions">
              <button
                type="button"
                className="cancel-product-btn"
                onClick={() => navigate("/seller/dashboard")}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="submit-product-btn"
                disabled={loading}
              >
                {loading ? "Adding Product..." : "＋ Add Product"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
