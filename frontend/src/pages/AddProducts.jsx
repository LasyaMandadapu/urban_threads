
import { useState } from "react";
import { useNavigate } from "react-router";
import api from "../api";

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
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await api.post("/api/seller/products/", {
        ...formData,
        price: Number(formData.price),
        rating: Number(formData.rating),
        total_reviews: Number(formData.total_reviews),
      });

      setMessage("Product added successfully!");

      setTimeout(() => {
        navigate("/seller/dashboard");
      }, 1200);
    } catch (error) {
  console.error("Add Product Error:", error);

  setMessage(
    JSON.stringify(
      error.response?.data || error.message
    )
  );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "30px auto", padding: "25px" }}>
      <h1>Add New Product</h1>

      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Product Title" value={formData.title} onChange={handleChange} required />
        <input name="brand" placeholder="Brand" value={formData.brand} onChange={handleChange} required />

        <label>Size</label>
        <select name="size" value={formData.size} onChange={handleChange}>
          {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>

        <input name="colour" placeholder="Colour" value={formData.colour} onChange={handleChange} required />

        <label>Category</label>
        <select name="category" value={formData.category} onChange={handleChange}>
          {["Men", "Women", "Footwear", "Accessories", "Kids"].map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>

        <input name="price" type="number" placeholder="Price" value={formData.price} onChange={handleChange} required min="0.01" step="0.01" />
        <input name="imageUrl" type="url" placeholder="Image URL" value={formData.imageUrl} onChange={handleChange} required />
        <input name="rating" type="number" placeholder="Rating" value={formData.rating} onChange={handleChange} min="0" max="9.9" step="0.1" />
        <input name="total_reviews" type="number" placeholder="Total Reviews" value={formData.total_reviews} onChange={handleChange} min="0" />
        
        <textarea name="description" placeholder="Product Description" value={formData.description} onChange={handleChange} />

        <label>Availability</label>
        <select name="availability" value={formData.availability} onChange={handleChange}>
          <option value="In Stock">In Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

        <textarea name="designer_note" placeholder="Designer Note (optional)" value={formData.designer_note} onChange={handleChange} />

        <label>
          <input
            type="checkbox"
            name="is_designer"
            checked={formData.is_designer}
            onChange={handleChange}
          />
          Designer Line Product
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Adding Product..." : "Add Product"}
        </button>
      </form>

      <p>{message}</p>
    </div>
  );
}

export default AddProduct;
