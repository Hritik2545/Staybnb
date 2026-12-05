
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchFavorites, removeFavorite } from "../api";
import "../Auth.css";

const BACKEND_URL = "https://staybnb-cg0s.onrender.com";

function getImageUrl(property) {
    if (!property) {
        return "https://placehold.co/600x400?text=No+Image";
    }

    // Get cover image first, otherwise use the first available image
    const coverImage =
        property.images?.find((img) => img.isCover) ||
        property.images?.[0];

    const image =
        (typeof coverImage === "string" ? coverImage : null) ||
        coverImage?.imageUrl ||
        coverImage?.url ||
        coverImage?.path ||
        property.image ||
        property.imageUrl;

    if (!image) {
        return "https://placehold.co/600x400?text=No+Image";
    }

    // Keep external image URLs unchanged
    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image;
    }

    // Convert relative backend image paths into complete URLs
    return `${BACKEND_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

function Favorites() {
    const navigate = useNavigate();

    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function loadFavorites() {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const data = await fetchFavorites(token);

                if (isMounted) {
                    setFavorites(data);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Unable to load favorites");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadFavorites();

        return () => {
            isMounted = false;
        };
    }, [navigate]);

    async function handleRemove(propertyId) {
        const token = localStorage.getItem("token");

        try {
            await removeFavorite(propertyId, token);

            setFavorites((current) =>
                current.filter(
                    (favorite) =>
                        Number(favorite.propertyId) !== Number(propertyId)
                )
            );
        } catch (err) {
            alert(err.message || "Unable to remove favorite");
        }
    }

    if (loading) {
        return (
            <p className="favorites-message">
                Loading your favorites...
            </p>
        );
    }

    return (
        <div className="favorites-page">
            <header className="favorites-header">
                <Link to="/" className="favorites-brand">
                    ⌂ staybnb
                </Link>

                <Link to="/" className="back-home-link">
                    ← Back to home
                </Link>
            </header>

            <main className="favorites-content">
                <h1>My Favorites ❤️</h1>

                <p className="favorites-subtitle">
                    Your saved places, all in one spot.
                </p>

                {error ? (
                    <p className="favorites-message">{error}</p>
                ) : favorites.length === 0 ? (
                    <div className="favorites-empty">
                        <span>♡</span>
                        <h2>No favorites yet</h2>
                        <p>
                            Explore Staybnb and save places you love.
                        </p>

                        <Link to="/" className="explore-button">
                            Explore stays
                        </Link>
                    </div>
                ) : (
                    <div className="favorites-grid">
                        {favorites.map((favorite) => {
                            const property = favorite.Property;

                            if (!property) return null;

                            const image = getImageUrl(property);

                            return (
                                <article
                                    className="favorite-card"
                                    key={favorite.propertyId}
                                >
                                    <div className="favorite-card-image">
                                        <img
                                            src={image}
                                            alt={property.title || "Property"}
                                            loading="lazy"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src =
                                                    "https://placehold.co/600x400?text=Image+Not+Available";
                                            }}
                                        />

                                        <button
                                            className="favorite-remove-button"
                                            onClick={() =>
                                                handleRemove(
                                                    favorite.propertyId
                                                )
                                            }
                                            aria-label="Remove from favorites"
                                        >
                                            ♥
                                        </button>
                                    </div>

                                    <div className="favorite-card-details">
                                        <h3>{property.title}</h3>

                                        <p>{property.location}</p>

                                        <p className="favorite-card-price">
                                            <strong>
                                                ₹
                                                {Number(
                                                    property.price
                                                ).toLocaleString("en-IN")}
                                            </strong>{" "}
                                            night
                                        </p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default Favorites;
