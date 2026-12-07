
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Favorites from "./pages/Favorites.jsx";
import PropertyDetails from "./pages/PropertyDetails.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import BookingConfirmation from "./pages/BookingConfirmation.jsx";
import HostDashboard from "./pages/HostDashboard.jsx";
import AddProperty from "./pages/AddProperty.jsx";

import {
  fetchProperties,
  fetchFavorites,
  addFavorite,
  removeFavorite,
  fetchProfile,
} from "./api";

import "./App.css";

// Deployed backend URL
const BACKEND_URL = "https://staybnb-cg0s.onrender.com";

// Convert a property image (string or image object) into a complete URL.
function getImageUrl(image) {
  const imagePath =
    typeof image === "string"
      ? image
      : image?.imageUrl || image?.url || image?.path || image?.image;

  if (typeof imagePath !== "string" || !imagePath.trim()) {
    return "https://placehold.co/600x400?text=No+Image";
  }

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }

  return `${BACKEND_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

const categories = [
  { name: "Amazing views", icon: "🏞️" },
  { name: "Beachfront", icon: "🏖️" },
  { name: "Amazing pools", icon: "🏊" },
  { name: "Cabins", icon: "🛖" },
  { name: "Countryside", icon: "🌳" },
  { name: "Luxury", icon: "✨" },
  { name: "Lakefront", icon: "🌊" },
  { name: "Tiny homes", icon: "🏡" },
  { name: "Tropical", icon: "🌴" },
  { name: "Castles", icon: "🏰" },
];

function Navbar() {
  const [activeTab, setActiveTab] = useState("Stays");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("token");

      if (!token) {
        setUser(null);
        return;
      }

      try {
        const profile = await fetchProfile(token);
        setUser(profile);
      } catch (error) {
        console.error("Session verification failed:", error);
        localStorage.removeItem("token");
        setUser(null);
      }
    }

    checkLogin();
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
    setProfileMenuOpen(false);
    navigate("/");
  }

  return (
    <header className="navbar">
      <Link className="brand" to="/" aria-label="Staybnb home">
        <span className="brand-icon">⌂</span>
        <span>staybnb</span>
      </Link>

      <nav className="nav-tabs" aria-label="Explore">
        <button
          className={activeTab === "Stays" ? "nav-tab active" : "nav-tab"}
          onClick={() => setActiveTab("Stays")}
        >
          <span className="nav-tab-icon">🏠</span>
          <span>Stays</span>
        </button>

        <button
          className={
            activeTab === "Experiences" ? "nav-tab active" : "nav-tab"
          }
          onClick={() => setActiveTab("Experiences")}
        >
          <span className="nav-tab-icon">🎈</span>
          <span>Experiences</span>
        </button>

        <button
          className={activeTab === "Services" ? "nav-tab active" : "nav-tab"}
          onClick={() => setActiveTab("Services")}
        >
          <span className="nav-tab-icon">🛎️</span>
          <span>Services</span>
        </button>
      </nav>

      <div className="nav-actions">
        <button
          className="host-button"
          onClick={() => navigate("/host")}
        >
          Become a host
        </button>

        <div className="profile-menu-container">
          <button
            className="profile-button"
            aria-label="Open profile menu"
            aria-expanded={profileMenuOpen}
            onClick={() => setProfileMenuOpen((open) => !open)}
          >
            <span>☰</span>
            <span className="profile-avatar">●</span>
          </button>

          {profileMenuOpen && (
            <div className="profile-dropdown">
              {user ? (
                <>
                  <div className="profile-user-info">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <div className="profile-dropdown-divider" />

                  <Link
                    to="/favorites"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    My favorites
                  </Link>

                  <Link
                    to="/my-bookings"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    My Bookings
                  </Link>

                  <button
                    className="profile-logout"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="profile-dropdown-login"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="profile-dropdown-register"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function SearchBar({ onSearch }) {
  const [destination, setDestination] = useState("");
  const [guests, setGuests] = useState("2 guests");

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(destination.trim());
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <label className="search-section destination-section">
        <span className="search-label">Where</span>

        <input
          type="text"
          placeholder="Search destinations"
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
        />
      </label>

      <div className="search-divider" />

      <label className="search-section">
        <span className="search-label">Check in</span>
        <span className="search-placeholder">Add dates</span>
      </label>

      <div className="search-divider" />

      <label className="search-section">
        <span className="search-label">Check out</span>
        <span className="search-placeholder">Add dates</span>
      </label>

      <div className="search-divider" />

      <label className="search-section guests-section">
        <span className="search-label">Who</span>

        <select
          value={guests}
          onChange={(event) => setGuests(event.target.value)}
        >
          <option>1 guest</option>
          <option>2 guests</option>
          <option>3 guests</option>
          <option>4 guests</option>
          <option>5 guests</option>
          <option>6 guests</option>
        </select>
      </label>

      <button
        className="search-button"
        type="submit"
        aria-label="Search stays"
      >
        <span>⌕</span>
      </button>
    </form>
  );
}

function CategoryBar({
  selectedCategory,
  onSelectCategory,
  onOpenFilters,
  activeFilterCount,
}) {
  return (
    <div className="category-bar">
      <button
        className={`category-item ${
          selectedCategory === "All" ? "selected" : ""
        }`}
        onClick={() => onSelectCategory("All")}
      >
        <span className="category-icon">⌂</span>
        <span className="category-name">All stays</span>
      </button>

      {categories.map((category) => (
        <button
          key={category.name}
          className={`category-item ${
            selectedCategory === category.name ? "selected" : ""
          }`}
          onClick={() => onSelectCategory(category.name)}
        >
          <span className="category-icon">{category.icon}</span>
          <span className="category-name">{category.name}</span>
        </button>
      ))}

      <button className="category-filter" onClick={onOpenFilters}>
        <span>☷</span>
        <span>Filters</span>

        {activeFilterCount > 0 && (
          <span className="filter-count">{activeFilterCount}</span>
        )}
      </button>
    </div>
  );
}

function FiltersModal({
  filters,
  onChange,
  onClose,
  onApply,
  onClear,
}) {
  return (
    <div className="filter-overlay" onClick={onClose}>
      <section
        className="filter-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="filter-modal-header">
          <button
            type="button"
            className="filter-close"
            onClick={onClose}
            aria-label="Close filters"
          >
            ×
          </button>

          <h2 id="filter-title">Filters</h2>
          <span />
        </div>

        <div className="filter-modal-body">
          <section className="filter-group">
            <h3>Price range</h3>

            <p className="filter-description">
              Prices are per night in Indian rupees.
            </p>

            <div className="filter-price-fields">
              <label>
                <span>Minimum price</span>

                <input
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(event) =>
                    onChange("minPrice", event.target.value)
                  }
                  placeholder="₹0"
                />
              </label>

              <label>
                <span>Maximum price</span>

                <input
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(event) =>
                    onChange("maxPrice", event.target.value)
                  }
                  placeholder="No limit"
                />
              </label>
            </div>
          </section>

          <div className="filter-separator" />

          <section className="filter-group">
            <h3>Guest rating</h3>

            <p className="filter-description">
              Choose the minimum property rating.
            </p>

            <div className="rating-options">
              {[
                { label: "Any rating", value: "0" },
                { label: "4.5+", value: "4.5" },
                { label: "4.8+", value: "4.8" },
                { label: "4.9+", value: "4.9" },
              ].map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={`rating-option ${
                    filters.minRating === option.value ? "chosen" : ""
                  }`}
                  onClick={() =>
                    onChange("minRating", option.value)
                  }
                >
                  {option.label}

                  {filters.minRating === option.value && (
                    <span>✓</span>
                  )}
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="filter-modal-footer">
          <button
            type="button"
            className="clear-filters"
            onClick={onClear}
          >
            Clear all
          </button>

          <button
            type="button"
            className="apply-filters"
            onClick={onApply}
          >
            Show stays
          </button>
        </div>
      </section>
    </div>
  );
}

function PropertyCard({ property, isFavorite, onToggleFavorite }) {
  return (
    <article className="property-card">
      <div className="property-image-container">
        <img
          className="property-image"
          src={property.image}
          alt={property.title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              "https://placehold.co/600x400?text=Image+Unavailable";
          }}
        />

        <span className="guest-favorite">Guest favourite</span>

        <button
          className={`favorite-button ${
            isFavorite ? "favorited" : ""
          }`}
          onClick={() => onToggleFavorite(property.id)}
          aria-label={
            isFavorite
              ? "Remove from favourites"
              : "Add to favourites"
          }
          aria-pressed={isFavorite}
        >
          {isFavorite ? "♥" : "♡"}
        </button>

        <div className="image-dots" aria-hidden="true">
          <span className="dot active-dot" />
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
        </div>
      </div>

      <div className="property-details">
        <div className="property-heading">
          <h3 className="property-location">
            {property.location}
          </h3>

          <span className="property-rating">
            ★ {property.rating}
          </span>
        </div>

        <p className="property-distance">{property.distance}</p>
        <p className="property-dates">{property.dates}</p>

        <p className="property-price">
          <strong>
            ₹{property.price.toLocaleString("en-IN")}
          </strong>
          <span> night</span>
        </p>

        <Link
          to={`/property/${property.id}`}
          className="view-property-link"
        >
          View details →
        </Link>
      </div>
    </article>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <p>© 2026 Staybnb, Inc.</p>

        <div className="footer-links">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
          <a href="#sitemap">Sitemap</a>
        </div>

        <div className="footer-language">
          <span>◎</span> English (IN) <span>₹ INR</span>
        </div>
      </div>

      <p className="footer-note">
        Find your next stay, discover new places, and make yourself at home.
      </p>
    </footer>
  );
}

function Home() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  const defaultFilters = {
    minPrice: "",
    maxPrice: "",
    minRating: "0",
  };

  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);

  const [apiProperties, setApiProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // Load logged-in user's favourites.
  useEffect(() => {
    let isMounted = true;

    async function loadFavorites() {
      const token = localStorage.getItem("token");

      if (!token) {
        setFavorites([]);
        return;
      }

      try {
        const data = await fetchFavorites(token);

        if (isMounted) {
          setFavorites(
            data.map((favorite) => Number(favorite.propertyId))
          );
        }
      } catch (error) {
        console.error("Failed to load favorites:", error);
      }
    }

    loadFavorites();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch properties from the backend.
  useEffect(() => {
    let isMounted = true;

    async function loadProperties() {
      try {
        setLoading(true);
        setApiError("");

        const data = await fetchProperties();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected properties response format.");
        }

        if (isMounted) {
          setApiProperties(data);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(
            error.message || "Unable to load properties."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProperties();

    return () => {
      isMounted = false;
    };
  }, []);

  function updateFilter(name, value) {
    setFilters((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function clearFilters() {
    setFilters({ ...defaultFilters });
    setAppliedFilters({ ...defaultFilters });
  }

  function applyFilters() {
    const minPrice =
      filters.minPrice === "" ? null : Number(filters.minPrice);

    const maxPrice =
      filters.maxPrice === "" ? null : Number(filters.maxPrice);

    if (
      (minPrice !== null &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== null &&
        (!Number.isFinite(maxPrice) || maxPrice < 0))
    ) {
      alert("Prices cannot be negative. Please enter valid prices.");
      return;
    }

    if (
      minPrice !== null &&
      maxPrice !== null &&
      minPrice > maxPrice
    ) {
      alert("Minimum price cannot be greater than maximum price.");
      return;
    }

    setAppliedFilters({ ...filters });
    setFilterOpen(false);
  }

  const activeFilterCount = [
    appliedFilters.minPrice !== "",
    appliedFilters.maxPrice !== "",
    appliedFilters.minRating !== "0",
  ].filter(Boolean).length;

  // Add or remove a property from favourites.
  async function toggleFavorite(propertyId) {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to save properties to your favorites.");
      return;
    }

    if (favoriteLoading) return;

    const id = Number(propertyId);
    const isAlreadyFavorite = favorites.includes(id);

    try {
      setFavoriteLoading(true);

      if (isAlreadyFavorite) {
        await removeFavorite(id, token);

        setFavorites((current) =>
          current.filter((favoriteId) => favoriteId !== id)
        );
      } else {
        await addFavorite(id, token);

        setFavorites((current) =>
          current.includes(id) ? current : [...current, id]
        );
      }
    } catch (error) {
      console.error("Favorite update failed:", error);
      alert(error.message || "Unable to update favorites.");
    } finally {
      setFavoriteLoading(false);
    }
  }

  // Prepare property listings and select the cover image.
  const displayProperties = apiProperties.map((property) => {
    const images = Array.isArray(property.images)
      ? property.images
      : [];

    // Keep the full image value because it may be a URL string or an object.
    const coverImage =
      images.find((img) => img && typeof img === "object" && img.isCover) ||
      images[0] ||
      property.image ||
      property.imageUrl;

    return {
      ...property,
      id: property.id,
      title: property.title || "Beautiful place to stay",
      location: property.location || "Location unavailable",
      price: Number(property.price) || 0,
      rating: Number(property.rating) || 4.8,
      image: getImageUrl(coverImage),
      distance: property.distance || "Discover this property",
      dates: property.dates || "Available for booking",
      category: property.category || "Amazing views",
    };
  });

  // Apply category, search, price, and rating filters.
  const filteredProperties = displayProperties.filter((property) => {
    const matchesCategory =
      selectedCategory === "All" ||
      property.category === selectedCategory;

    const searchText = searchQuery.trim().toLowerCase();

    const matchesSearch =
      property.location.toLowerCase().includes(searchText) ||
      property.title.toLowerCase().includes(searchText) ||
      property.category.toLowerCase().includes(searchText);

    const minPrice =
      appliedFilters.minPrice === ""
        ? 0
        : Number(appliedFilters.minPrice);

    const maxPrice =
      appliedFilters.maxPrice === ""
        ? Infinity
        : Number(appliedFilters.maxPrice);

    const minRating = Number(appliedFilters.minRating);

    const matchesPrice =
      property.price >= minPrice &&
      property.price <= maxPrice;

    const matchesRating = property.rating >= minRating;

    return (
      matchesCategory &&
      matchesSearch &&
      matchesPrice &&
      matchesRating
    );
  });

  return (
    <div className="app">
      <Navbar />

      <main>
        <section className="search-container">
          <SearchBar onSearch={setSearchQuery} />
        </section>

        <CategoryBar
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenFilters={() => {
            setFilters({ ...appliedFilters });
            setFilterOpen(true);
          }}
          activeFilterCount={activeFilterCount}
        />

        <section className="listings-section">
          <div className="listings-header">
            <div>
              <h1>Find your next stay</h1>
              <p>Discover places that feel like home.</p>
            </div>

            <button
              className="favorites-toggle"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");

                if (favorites.length > 0) {
                  alert(
                    `You have ${favorites.length} saved ${
                      favorites.length === 1 ? "stay" : "stays"
                    }. Look for the filled hearts on the listings.`
                  );
                } else {
                  alert(
                    "Tap the heart on a property to save it to favourites."
                  );
                }
              }}
            >
              ♥ {favorites.length} saved
            </button>
          </div>

          {loading ? (
            <p className="listing-message">Loading stays...</p>
          ) : apiError ? (
            <div className="listing-message">
              <p>Could not load properties: {apiError}</p>

              <button onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          ) : filteredProperties.length > 0 ? (
            <div className="property-grid">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isFavorite={favorites.includes(Number(property.id))}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>⌕</span>
              <h2>No stays found</h2>

              <p>
                Try another destination or select a different category.
              </p>

              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  clearFilters();
                }}
              >
                Show all stays
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />

      {filterOpen && (
        <FiltersModal
          filters={filters}
          onChange={updateFilter}
          onClose={() => setFilterOpen(false)}
          onApply={applyFilters}
          onClear={clearFilters}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route path="/my-bookings" element={<MyBookings />} />

        <Route
          path="/booking-confirmation"
          element={<BookingConfirmation />}
        />

        <Route path="/host" element={<HostDashboard />} />

        <Route
          path="/host/add-property"
          element={<AddProperty />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
