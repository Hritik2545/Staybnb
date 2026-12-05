
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    fetchMyProperties,
    deleteProperty
} from "../api";
import "../App.css";

function HostDashboard() {
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    // Fetch properties belonging to the logged-in host
    async function loadProperties() {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await fetchMyProperties(token);

            setProperties(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Unable to load your properties.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProperties();
    }, []);

    // Delete a property
    async function handleDelete(propertyId) {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this property?"
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");

            setDeletingId(propertyId);

            await deleteProperty(propertyId, token);

            setProperties((current) =>
                current.filter((property) => property.id !== propertyId)
            );

            alert("Property deleted successfully!");
        } catch (err) {
            alert(err.message || "Unable to delete property.");
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className="host-dashboard-page">

            {/* Dashboard Header */}
            <header className="host-dashboard-header">
                <div>
                    <Link to="/" className="back-link">
                        ← Back to Staybnb
                    </Link>

                    <h1>Host Dashboard</h1>

                    <p>Manage your properties and hosting activities.</p>
                </div>

                <Link
                    to="/host/add-property"
                    className="add-property-button"
                >
                    + Add a property
                </Link>
            </header>

            {/* Property Statistics */}
            <section className="host-dashboard-stats">
                <div className="host-stat-card">
                    <span>My Properties</span>

                    <h2>{properties.length}</h2>

                    <p>Total listed properties</p>
                </div>
            </section>

            {/* Property Listings */}
            <section className="host-listings-section">

                <div className="host-listings-heading">
                    <h2>Your Listings</h2>

                    <span>{properties.length} properties</span>
                </div>

                {loading ? (
                    <p>Loading your properties...</p>
                ) : error ? (
                    <div className="host-empty-state">
                        <p>{error}</p>

                        <button onClick={loadProperties}>
                            Try again
                        </button>
                    </div>
                ) : properties.length === 0 ? (
                    <div className="host-empty-state">
                        <h3>You haven't listed any properties yet.</h3>

                        <p>
                            Start hosting by adding your first property.
                        </p>

                        <Link
                            to="/host/add-property"
                            className="add-property-button"
                        >
                            Add your first property
                        </Link>
                    </div>
                ) : (
                    <div className="host-property-grid">

                        {properties.map((property) => {

                            const image =
                                property.image ||
                                property.imageUrl ||
                                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9";

                            return (
                                <article
                                    className="host-property-card"
                                    key={property.id}
                                >

                                    <img
                                        src={image}
                                        alt={property.title}
                                        onError={(event) => {
                                            event.currentTarget.src =
                                                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9";
                                        }}
                                    />

                                    <div className="host-property-info">

                                        <h3>{property.title}</h3>

                                        <p>{property.location}</p>

                                        <strong>
                                            ₹
                                            {Number(property.price).toLocaleString("en-IN")}
                                            <span> / night</span>
                                        </strong>

                                        <div className="host-property-actions">

                                            <Link to={`/property/${property.id}`}>
                                                View property
                                            </Link>

                                            <button
                                                className="host-delete-button"
                                                onClick={() => handleDelete(property.id)}
                                                disabled={deletingId === property.id}
                                            >
                                                {deletingId === property.id
                                                    ? "Deleting..."
                                                    : "Delete"}
                                            </button>

                                        </div>
                                    </div>
                                </article>
                            );
                        })}

                    </div>
                )}

            </section>
        </div>
    );
}

export default HostDashboard;
