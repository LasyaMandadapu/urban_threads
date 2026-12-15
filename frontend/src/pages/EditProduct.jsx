
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import api from "../api";
import "./EditProduct.css";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/api/seller/products/${id}/`);
        setFormData(response.data);
      } catch (err) {
        setError(true);
        setMessage("Unable to load product. Please try again.");
      } finally {
        setFetching(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError(false);

    try {
      await api.patch(`/api/seller/products/${id}/`, {
        ...formData,
        price: Number(formData.price),
        rating: Number(formData.rating),
        total_reviews: Number(formData.total_reviews),
      });

      setMessage("Product updated successfully!");

      setTimeout(() => {
        navigate("/seller/dashboard");
      }, 1200);
    } catch (err) {
      const errors = err.response?.data;

      setError(true);
      setMessage(
        errors
          ? Object.entries(errors)
              .map(([field, value]) =>
                `${field}: ${Array.isArray(value) ? value.join(", ") : value}`
              )
              .join(" | ")
          : "Update failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="edit-product-state">
        <div className="edit-product-spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="edit-product-state">
        <p className="edit-error-text">{message || "Product not found."}</p>
        <button
          className="edit-back-btn"
          onClick={() => navigate("/seller/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="edit-product-page">
      <div className="edit-product-container">

        {/* Header */}
        <div className="edit-product-header">
          <div>
            <span className="edit-product-eyebrow">SELLER WORKSPACE</span>
            <h1>Edit Product</h1>
            <p>Update your product information and store details.</p>
          </div>

          <button
            type="button"
            className="edit-back-btn"
            onClick={() => navigate("/seller/dashboard")}
          >
            ← Dashboard
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-product-form">

          {/* Product Image */}
          <div className="edit-image-section">
            <div className="edit-image-preview">
              {formData.imageUrl ? (
                <img
                  src={formData.imageUrl}
                  alt={formData.title || "Product preview"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  onLoad={(e) => {
                    e.currentTarget.style.display = "block";
                  }}
                />
              ) : (
                <div className="edit-image-placeholder">
                  <span>＋</span>
                  <p>Product image preview</p>
                </div>
              )}
            </div>

            <div className="edit-image-info">
              <h3>Product Image</h3>
              <p>Update the image URL to change the product picture.</p>

              <div className="edit-form-group">
                <label htmlFor="imageUrl">Image URL</label>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  type="url"
                  value={formData.imageUrl || ""}
                  onChange={handleChange}
                  placeholder="Enter product image URL"
                />
              </div>
            </div>
          </div>

          {/* Product Details */}
          <section className="edit-form-section">
            <div className="edit-section-heading">
              <h2>Product Information</h2>
              <p>Basic details about your product.</p>
            </div>

            <div className="edit-form-grid">
              <div className="edit-form-group">
                <label htmlFor="title">Product Title *</label>
                <input
                  id="title"
                  name="title"
                  value={formData.title || ""}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="edit-form-group">
                <label htmlFor="brand">Brand *</label>
                <input
                  id="brand"
                  name="brand"
                  value={formData.brand || ""}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="edit-form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category || "Men"}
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

              <div className="edit-form-group">
                <label htmlFor="size">Size</label>
                <select
                  id="size"
                  name="size"
                  value={formData.size || "M"}
                  onChange={handleChange}
                >
                  {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <div className="edit-form-group">
                <label htmlFor="colour">Colour</label>
                <input
                  id="colour"
                  name="colour"
                  value={formData.colour || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label htmlFor="price">Price (₹) *</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formData.price ?? ""}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="edit-form-group">
                <label htmlFor="rating">Rating</label>
                <input
                  id="rating"
                  name="rating"
                  type="number"
                  min="0"
                  max="9.9"
                  step="0.1"
                  value={formData.rating ?? "0"}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label htmlFor="total_reviews">Total Reviews</label>
                <input
                  id="total_reviews"
                  name="total_reviews"
                  type="number"
                  min="0"
                  value={formData.total_reviews ?? "0"}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="edit-form-section">
            <div className="edit-section-heading">
              <h2>Description</h2>
              <p>Give customers useful information about this product.</p>
            </div>

            <div className="edit-form-group">
              <textarea
                id="description"
                name="description"
                rows="4"
                value={formData.description || ""}
                onChange={handleChange}
                placeholder="Enter product description..."
              />
            </div>
          </section>

          {/* Availability and Designer */}
          <section className="edit-form-section">
            <div className="edit-section-heading">
              <h2>Additional Settings</h2>
              <p>Manage availability and Designer Line visibility.</p>
            </div>

            <div className="edit-form-grid">
              <div className="edit-form-group">
                <label htmlFor="availability">Availability</label>
                <select
                  id="availability"
                  name="availability"
                  value={formData.availability || "In Stock"}
                  onChange={handleChange}
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              <div className="edit-designer-option">
                <label className="edit-checkbox-label">
                  <input
                    type="checkbox"
                    name="is_designer"
                    checked={Boolean(formData.is_designer)}
                    onChange={handleChange}
                  />
                  <span>Designer Line Product</span>
                </label>
                <p>Show this item in your exclusive collection.</p>
              </div>
            </div>

            <div className="edit-form-group edit-designer-note">
              <label htmlFor="designer_note">Designer Note (Optional)</label>
              <textarea
                id="designer_note"
                name="designer_note"
                rows="3"
                value={formData.designer_note || ""}
                onChange={handleChange}
                placeholder="Add a note about this design..."
              />
            </div>
          </section>

          {/* Feedback */}
          {message && (
            <div
              className={`edit-product-message ${
                error ? "edit-message-error" : "edit-message-success"
              }`}
              role="alert"
            >
              {error ? "⚠ " : "✓ "}
              {message}
            </div>
          )}

          {/* Actions */}
          <div className="edit-product-actions">
            <button
              type="button"
              className="edit-cancel-btn"
              onClick={() => navigate("/seller/dashboard")}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-save-btn"
              disabled={loading}
            >
              {loading ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default EditProduct;
