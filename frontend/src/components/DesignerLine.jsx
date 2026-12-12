
import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api";
import "./DesignerLine.css";

function DesignerLine() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loginRequired, setLoginRequired] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDesignerProducts = async () => {
      try {
        const response = await api.get(
          "/api/products/?is_designer=true&page_size=6"
        );

        setProducts(response.data.results || []);
      } catch (err) {
        if (err.response?.status === 401) {
          setLoginRequired(true);
        } else {
          setError("Unable to load Designer Line products.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDesignerProducts();
  }, []);

  if (loading) {
    return (
      <section className="designer-section">
        <p className="designer-message">Loading Designer Line...</p>
      </section>
    );
  }

  if (loginRequired) {
    return (
      <section className="designer-login">
        <h2>Exclusive Designer Line</h2>
        <p>Please login to explore our exclusive collection.</p>
        <Link to="/login" className="designer-login-btn">
          Login Now
        </Link>
      </section>
    );
  }

  if (error) {
    return <p className="designer-message">{error}</p>;
  }

  return (
    <section className="designer-section">

      <div className="designer-heading">
        <h2>Exclusive Designer Line</h2>
        <p>Explore our premium collection.</p>
      </div>

      <div className="designer-grid">
        {products.map((product) => (
          <Link
            to={`/products/${product.id}`}
            key={product.id}
            className="designer-card"
          >
            <div className="designer-image-container">
              <img
                src={product.imageUrl}
                alt={product.title}
                className="designer-image"
                loading="lazy"
              />
            </div>

            <div className="designer-card-content">
              <h3>{product.title}</h3>

              <p className="designer-price">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              <p className="designer-description">
                {product.designer_note || "An exclusive Designer Line creation."}
              </p>

              <span className="designer-view">
                View Product →
              </span>
            </div>
          </Link>
        ))}
      </div>

    </section>
  );
}

export default DesignerLine;
