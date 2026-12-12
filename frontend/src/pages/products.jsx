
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

  // Fetch products
  const fetchProducts = async (url = "/api/products/") => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(url);
      const data = response.data;

      const formattedProducts = (data.results || []).map((product) => ({
        ...product,
        price: Number(product.price),
      }));

      setProducts(formattedProducts);
      setNextPage(data.next);
      setPreviousPage(data.previous);
    } catch (err) {
      console.error(err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Build filter URL
  const buildFilterUrl = () => {
    const params = new URLSearchParams();

    if (searchTerm) params.set("search", searchTerm);
    if (category) params.set("category", category);
    if (ordering) params.set("ordering", ordering);
    if (rating) params.set("rating", rating);

    const query = params.toString();

    return query ? `/api/products/?${query}` : "/api/products/";
  };

  // Search products
  const handleSearch = (e) => {
    e.preventDefault();

    const query = search.trim();
    setSearchTerm(query);

    const params = new URLSearchParams();

    if (query) params.set("search", query);
    if (category) params.set("category", category);
    if (ordering) params.set("ordering", ordering);
    if (rating) params.set("rating", rating);

    const queryString = params.toString();

    fetchProducts(
      queryString ? `/api/products/?${queryString}` : "/api/products/"
    );
  };

  // Apply filters
  const handleApplyFilters = () => {
    fetchProducts(buildFilterUrl());
  };

  // Clear filters
  const handleClearFilters = () => {
    setSearch("");
    setSearchTerm("");
    setCategory("");
    setOrdering("");
    setRating("");
    fetchProducts("/api/products/");
  };

  // Add to cart
  const handleAddToCart = async (productId) => {
    try {
      setCartMessage((prev) => ({
        ...prev,
        [productId]: "Adding...",
      }));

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
          [productId]: "Unable to add product. Try again.",
        }));
      }
    }
  };

  return (
    <div className="products-page">

      {/* Store Heading */}
      <div className="store-heading">
        <h1>Urban Threads</h1>
        <p>Discover your style. Wear your confidence.</p>
      </div>

      {/* Designer Collection */}
      <DesignerLine />

      {/* Products Section */}
      <section className="products-section">

        <div className="products-heading">
          <div>
            <h2>Our Products</h2>
            <p>Explore our latest fashion collection.</p>
          </div>
        </div>

        {/* Search */}
        <form className="product-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search by product name or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit" className="search-btn">
            Search
          </button>

          <button
            type="button"
            onClick={handleClearFilters}
            className="clear-btn"
          >
            Clear Filters
          </button>
        </form>

        {searchTerm && (
          <p className="search-result-text">
            Search results for: <strong>{searchTerm}</strong>
          </p>
        )}

        {/* Filters */}
        <div className="product-filters">

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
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
          >
            <option value="">Default Sorting</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
          </select>

          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            <option value="">All Ratings</option>
            <option value="3">3 Stars & Above</option>
            <option value="4">4 Stars & Above</option>
          </select>

          <button
            onClick={handleApplyFilters}
            className="apply-filter-btn"
          >
            Apply Filters
          </button>

        </div>

        {/* Product Results */}
        {loading ? (
          <div className="product-message">
            <h3>Loading products...</h3>
          </div>
        ) : error ? (
          <div className="product-message">
            <h3>{error}</h3>
            <button onClick={() => fetchProducts()}>
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="product-message">
            <h3>No products found.</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <>
            <div className="product-grid">

              {products.map((product) => (
                <div className="product-card" key={product.id}>

                  <Link
                    to={`/products/${product.id}`}
                    className="product-image-link"
                  >
                    <div className="product-image-wrapper">
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="product-image"
                        loading="lazy"
                      />
                    </div>
                  </Link>

                  <div className="product-card-content">

                    <p className="product-brand">
                      {product.brand}
                    </p>

                    <Link
                      to={`/products/${product.id}`}
                      className="product-title"
                    >
                      {product.title}
                    </Link>

                    <p className="product-category">
                      {product.category}
                    </p>

                    <div className="product-price-rating">
                      <span className="product-price">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>

                      <span className="product-rating">
                        {product.rating} ⭐
                      </span>
                    </div>

                    <p className="product-availability">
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
                        : "Add to Cart"}
                    </button>

                    {cartMessage[product.id] && (
                      <p className="cart-feedback">
                        {cartMessage[product.id]}
                      </p>
                    )}

                  </div>
                </div>
              ))}

            </div>

            {/* Pagination */}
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
