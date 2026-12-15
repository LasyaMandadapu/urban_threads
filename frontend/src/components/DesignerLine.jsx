
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import api from "../api";
import "./DesignerLine.css";

function DesignerLine() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loginRequired, setLoginRequired] = useState(false);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState([]);

  const carouselRef = useRef(null);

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

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({
        left: direction * 300,
        behavior: "smooth",
      });
    }
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  if (loading) {
    return (
      <section className="designer-section">
        <div className="designer-loading">
          <span className="designer-spinner"></span>
          <p>Discovering exclusive styles...</p>
        </div>
      </section>
    );
  }

  if (loginRequired) {
    return (
      <section className="designer-login">
        <span className="designer-login-icon">✧</span>
        <p className="designer-eyebrow">MEMBERS ONLY</p>
        <h2>Exclusive Designer Line</h2>
        <p>Please login to explore our exclusive collection.</p>
        <Link to="/login" className="designer-login-btn">
          Login to Explore →
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section className="designer-section">
        <p className="designer-message">{error}</p>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="designer-section">
        <div className="designer-empty">
          <h2>Exclusive Designer Line</h2>
          <p>New designer collections are coming soon.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="designer-section">

      {/* Collection Banner */}
      <div className="designer-hero">
        <div className="designer-hero-content">
          <span className="designer-hero-eyebrow">
            THE URBAN THREADS EXCLUSIVE
          </span>

          <h2>
            Designer <span>Line</span>
          </h2>

          <p>
            Discover thoughtfully curated designs, timeless elegance
            and styles that make every moment special.
          </p>

          <a href="#designer-products" className="designer-shop-btn">
            Explore Collection <span>→</span>
          </a>
        </div>

        <div className="designer-hero-decoration">
          <span>U</span>
          <small>URBAN THREADS</small>
        </div>
      </div>

      {/* Collection Heading */}
      <div className="designer-collection-heading" id="designer-products">
        <div>
          <span className="designer-section-eyebrow">
            CURATED JUST FOR YOU
          </span>
          <h2>Exclusive Designer Collection</h2>
          <p>Distinctive pieces. Effortless style. Your signature look.</p>
        </div>

        <div className="designer-carousel-controls">
          <button
            type="button"
            onClick={() => scrollCarousel(-1)}
            aria-label="Scroll products left"
            className="designer-arrow"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={() => scrollCarousel(1)}
            aria-label="Scroll products right"
            className="designer-arrow"
          >
            ›
          </button>
        </div>
      </div>

      {/* Product Carousel */}
      <div className="designer-carousel" ref={carouselRef}>
        {products.map((product, index) => (
          <article className="designer-card" key={product.id}>

            <div className="designer-image-container">
              <Link
                to={`/products/${product.id}`}
                className="designer-image-link"
                aria-label={`View ${product.title}`}
              >
                <div className="designer-image-placeholder">
                  <span>UT</span>
                  <small>URBAN THREADS</small>
                </div>

                {product.imageUrl && (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="designer-image"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </Link>

              <span className="designer-product-badge">
                {index === 0 ? "EXCLUSIVE" : "DESIGNER PICK"}
              </span>

              <button
                type="button"
                className={`designer-wishlist ${
                  wishlist.includes(product.id) ? "wishlisted" : ""
                }`}
                onClick={() => toggleWishlist(product.id)}
                aria-label={
                  wishlist.includes(product.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                aria-pressed={wishlist.includes(product.id)}
              >
                {wishlist.includes(product.id) ? "♥" : "♡"}
              </button>
            </div>

            <div className="designer-card-content">
              <span className="designer-card-category">
                DESIGNER COLLECTION
              </span>

              <Link
                to={`/products/${product.id}`}
                className="designer-product-title"
              >
                {product.title}
              </Link>

              <p className="designer-price">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              <div className="designer-rating">
                <span>★</span>
                <strong>{Number(product.rating || 0).toFixed(1)}</strong>
                <small>({product.total_reviews || 0} reviews)</small>
              </div>

              <p className="designer-description">
                {product.designer_note ||
                  "An exclusive creation from our designer collection."}
              </p>

              <Link
                to={`/products/${product.id}`}
                className="designer-view-btn"
              >
                View Product <span>→</span>
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="designer-carousel-footer">
        <span>EXPLORE OUR EXCLUSIVE COLLECTION</span>
        <span>{products.length} DESIGNS</span>
      </div>

    </section>
  );
}

export default DesignerLine;
