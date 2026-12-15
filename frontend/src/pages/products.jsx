
import DesignerLine from "../components/DesignerLine";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../api";
import "./Products.css";

function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [nextPage, setNextPage] = useState(null);
  const [previousPage, setPreviousPage] = useState(null);
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [ordering, setOrdering] = useState("");
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState({});
  const [wishlist, setWishlist] = useState([]);

  const fetchProducts = async (url = "/api/products/") => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(url);
      const data = response.data;

      setProducts((data.results || []).map((product) => ({
        ...product,
        price: Number(product.price),
      })));

      setNextPage(data.next);
      setPreviousPage(data.previous);
    } catch (err) {
      console.error("Products Error:", err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const buildFilterUrl = (overrides = {}) => {
    const params = new URLSearchParams();

    const values = {
      search: overrides.search ?? searchTerm,
      category: overrides.category ?? category,
      ordering: overrides.ordering ?? ordering,
      rating: overrides.rating ?? rating,
    };

    Object.entries(values).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });

    const query = params.toString();
    return query ? `/api/products/?${query}` : "/api/products/";
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const query = search.trim();
    setSearchTerm(query);
    fetchProducts(buildFilterUrl({ search: query }));
  };

  // const handleApplyFilters = () => {
  //   fetchProducts(buildFilterUrl());
  // };

  const handleApplyFilters = () => {
  const params = new URLSearchParams();

  if (searchTerm.trim()) {
    params.set("search", searchTerm.trim());
  }

  if (category) {
    params.set("category", category);
  }

  if (ordering) {
    params.set("ordering", ordering);
  }

  if (rating) {
    params.set("rating", rating);
  }

  const query = params.toString();
  const url = query
    ? `/api/products/?${query}`
    : "/api/products/";

  fetchProducts(url);
};

  // const handleCategoryShortcut = (value) => {
  //   setCategory(value);
  //   fetchProducts(buildFilterUrl({ category: value }));
  // };
  const handleCategoryShortcut = (value) => {
  setCategory(value);

  const params = new URLSearchParams();

  if (searchTerm.trim()) params.set("search", searchTerm.trim());
  if (value) params.set("category", value);
  if (ordering) params.set("ordering", ordering);
  if (rating) params.set("rating", rating);

  const query = params.toString();

  fetchProducts(
    query ? `/api/products/?${query}` : "/api/products/"
  );
};

  const handleClearFilters = () => {
    setSearch("");
    setSearchTerm("");
    setCategory("");
    setOrdering("");
    setRating("");
    setCartMessage({});
    fetchProducts("/api/products/");
  };

  const handleAddToCart = async (productId) => {
    setCartMessage((prev) => ({
      ...prev,
      [productId]: "Adding...",
    }));

    try {
      await api.post("/api/cart/", {
        product_id: productId,
        quantity: 1,
      });

      setCartMessage((prev) => ({
        ...prev,
        [productId]: "Added to cart successfully!",
      }));
    } catch (err) {
      if (err.response?.status === 401) {
        setCartMessage((prev) => ({
          ...prev,
          [productId]: "",
        }));
        alert("Please login to add products to your cart.");
        navigate("/login");
      } else {
        setCartMessage((prev) => ({
          ...prev,
          [productId]: "Unable to add product. Please try again.",
        }));
      }
    }
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const categories = [
    { label: "All Products", value: "", icon: "✦" },
    { label: "Men", value: "Men", icon: "♧" },
    { label: "Women", value: "Women", icon: "♙" },
    { label: "Footwear", value: "Footwear", icon: "⌁" },
    { label: "Accessories", value: "Accessories", icon: "◇" },
    { label: "Kids", value: "Kids", icon: "♧" },
  ];

  return (
    <div className="products-page">
      <DesignerLine />

      <section className="products-section">
        <div className="products-hero">
          <div className="products-hero-content">
            <span className="products-hero-eyebrow">
              SHOP OUR COLLECTION
            </span>
            <h1>Our Products</h1>
            <p>Explore our latest fashion collection for every occasion.</p>
          </div>
          <div className="products-hero-decoration">UT</div>
        </div>

        <div className="products-toolbar">
          <form className="product-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search by product name or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="search-btn">Search</button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="clear-btn"
            >
              ↻ Clear Filters
            </button>
          </form>

          <div className="product-filters">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Footwear">Footwear</option>
              <option value="Accessories">Accessories</option>
              <option value="Kids">Kids</option>
            </select>

            <select
              value={ordering}
              onChange={(e) => setOrdering(e.target.value)}
              aria-label="Sort products"
            >
              <option value="">Default Sorting</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>

            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              aria-label="Filter by rating"
            >
              <option value="">All Ratings</option>
              <option value="3">3 Stars & Above</option>
              <option value="4">4 Stars & Above</option>
            </select>

            <button
              type="button"
              onClick={handleApplyFilters}
              className="apply-filter-btn"
            >
              Apply Filters
            </button>
          </div>

          <div className="category-shortcuts">
            {categories.map((item) => (
              <button
                key={item.value || "all"}
                type="button"
                className={`category-chip ${
                  category === item.value ? "active" : ""
                }`}
                onClick={() => handleCategoryShortcut(item.value)}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {searchTerm && (
          <p className="search-result-text">
            Showing results for: <strong>{searchTerm}</strong>
          </p>
        )}

        {loading ? (
          <div className="product-message">
            <span className="products-spinner"></span>
            <h3>Finding your perfect style...</h3>
          </div>
        ) : error ? (
          <div className="product-message">
            <h3>{error}</h3>
            <button onClick={() => fetchProducts()}>Try Again</button>
          </div>
        ) : products.length === 0 ? (
          <div className="product-message products-empty">
            <span>◇</span>
            <h3>No products found</h3>
            <p>Try changing your search or filters.</p>
            <button onClick={handleClearFilters}>View All Products</button>
          </div>
        ) : (
          <>
            <div className="product-results-heading">
              <div>
                <span>CURATED FOR YOU</span>
                <h2>Discover Your Style</h2>
              </div>
              <p>{products.length} products on this page</p>
            </div>

            <div className="product-grid">
              {products.map((product, index) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image-wrapper">
                    <Link
                      to={`/products/${product.id}`}
                      className="product-image-link"
                    >
                      <div className="product-image-placeholder">
                        <span>UT</span>
                        <small>URBAN THREADS</small>
                      </div>

                      {product.imageUrl &&
                        String(product.imageUrl).trim() && (
                        <img
                          src={String(product.imageUrl).trim()}
                          alt={product.title || "Urban Threads product"}
                          className="product-image"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.hidden = true;
                            e.currentTarget.parentElement?.classList.add(
                              "image-failed"
                            );
                          }}
                        />
                      )}
                    </Link>

                    {index === 0 && (
                      <span className="product-badge">Bestseller</span>
                    )}

                    {index === 1 && (
                      <span className="product-badge new-badge">
                        New Arrival
                      </span>
                    )}

                    <button
                      type="button"
                      className={`product-wishlist ${
                        wishlist.includes(product.id) ? "wishlisted" : ""
                      }`}
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Toggle wishlist"
                    >
                      {wishlist.includes(product.id) ? "♥" : "♡"}
                    </button>

                    <Link
                      to={`/products/${product.id}`}
                      className="product-quick-view"
                    >
                      Quick View →
                    </Link>
                  </div>

                  <div className="product-card-content">
                    <div className="product-brand-row">
                      <span className="product-brand">
                        {product.brand || "URBAN THREADS"}
                      </span>
                      <span className="product-rating">
                        <span>★</span>{" "}
                        {Number(product.rating || 0).toFixed(1)}
                      </span>
                    </div>

                    <Link
                      to={`/products/${product.id}`}
                      className="product-title"
                    >
                      {product.title}
                    </Link>

                    <div className="product-meta">
                      {product.category && <span>{product.category}</span>}
                      {product.size && <span>Size: {product.size}</span>}
                      {product.colour && <span>{product.colour}</span>}
                    </div>

                    <div className="product-price-row">
                      <span className="product-price">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      <span className="product-review-count">
                        {product.total_reviews || 0} reviews
                      </span>
                    </div>

                    <p className={`product-availability ${
                      product.availability === "Out of Stock"
                        ? "out-of-stock"
                        : ""
                    }`}>
                      <span className="availability-dot"></span>
                      {product.availability}
                    </p>

                    <button
                      className="add-cart-btn"
                      onClick={() => handleAddToCart(product.id)}
                      disabled={
                        cartMessage[product.id] === "Adding..." ||
                        product.availability === "Out of Stock"
                      }
                    >
                      {cartMessage[product.id] === "Adding..."
                        ? "Adding..."
                        : product.availability === "Out of Stock"
                        ? "Out of Stock"
                        : "Add to Cart →"}
                    </button>

                    {cartMessage[product.id] && (
                      <p className={`cart-feedback ${
                        cartMessage[product.id].includes("Unable")
                          ? "cart-error"
                          : ""
                      }`}>
                        {cartMessage[product.id]}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className="product-pagination">
              <button
                disabled={!previousPage}
                onClick={() => fetchProducts(previousPage)}
              >
                ← Previous
              </button>
              <span>Browse Products</span>
              <button
                disabled={!nextPage}
                onClick={() => fetchProducts(nextPage)}
              >
                Next →
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default Products;
