
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import api from "../api";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/api/seller/products/${id}/`);
        setFormData(response.data);
      } catch (error) {
        setMessage("Unable to load product.");
      }
    };

    fetchProduct();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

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
      }, 1000);
    } catch (error) {
      setMessage(
        JSON.stringify(error.response?.data || "Update failed.")
      );
    }
  };

  if (!formData) return <p>{message || "Loading product..."}</p>;

  return (
    <div style={{ maxWidth: "600px", margin: "30px auto" }}>
      <h1>Edit Product</h1>

      <form onSubmit={handleSubmit}>
        {["title", "brand", "colour", "price", "imageUrl",
          "rating", "total_reviews", "description", "designer_note"].map(
          (field) => (
            <div key={field} style={{ marginBottom: "12px" }}>
              <label>{field}</label>
              <input
                name={field}
                value={formData[field] ?? ""}
                onChange={handleChange}
              />
            </div>
          )
        )}

        <label>Size</label>
        <select name="size" value={formData.size} onChange={handleChange}>
          {["XS", "S", "M", "L", "XL", "XXL"].map((size) => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>

        <label>Category</label>
        <select name="category" value={formData.category} onChange={handleChange}>
          {["Men", "Women", "Footwear", "Accessories", "Kids"].map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>

        <label>Availability</label>
        <select
          name="availability"
          value={formData.availability}
          onChange={handleChange}
        >
          <option value="In Stock">In Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

        <button type="submit" style={{ marginTop: "20px" }}>
          Update Product
        </button>
      </form>

      <p>{message}</p>
    </div>
  );
}

export default EditProduct;
