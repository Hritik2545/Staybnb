
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    fetchMyProperties,
    deleteProperty,
    fetchHostBookings
} from "../api";

import "../App.css";

function HostDashboard() {
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [bookingsLoading, setBookingsLoading] = useState(true);

    const [error, setError] = useState("");
    const [bookingError, setBookingError] = useState("");

    const [deletingId, setDeletingId] = useState(null);

    // Load host properties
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

    // Load bookings made by guests for this host's properties
    async function loadBookings() {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setBookingsLoading(true);
            setBookingError("");

            const data = await fetchHostBookings(token);

            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            setBookingError(
                err.message || "Unable to load guest bookings."
            );
        } finally {
            setBookingsLoading(false);
        }
    }

    useEffect(() => {
        loadProperties();
        loadBookings();
    }, []);

    // Delete property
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

            // Refresh bookings after property deletion
            loadBookings();

        } catch (err) {
            alert(err.message || "Unable to delete property.");
        } finally {
            setDeletingId(null);
        }
    }

    // Format date
    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    }

    // Format price
    function formatPrice(price) {
        return Number(price || 0).toLocaleString("en-IN");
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

                    <p>
                        Manage your properties and guest bookings.
                    </p>
                </div>

                <Link
                    to="/host/add-property"
                    className="add-property-button"
                >
                    + Add a property
                </Link>
            </header>

            {/* Statistics */}
            <section className="host-dashboard-stats">

                <div className="host-stat-card">
                    <span>My Properties</span>
                    <h2>{properties.length}</h2>
                    <p>Total listed properties</p>
                </div>

                <div className="host-stat-card">
                    <span>Guest Bookings</span>
                    <h2>{bookings.length}</h2>
                    <p>Total bookings received</p>
                </div>

            </section>

            {/* Guest Bookings */}
            <section className="host-listings-section">

                <div className="host-listings-heading">
                    <h2>Guest Bookings</h2>

                    <span>
                        {bookings.length} bookings
                    </span>
                </div>

                {bookingsLoading ? (
                    <p>Loading guest bookings...</p>
                ) : bookingError ? (
                    <div className="host-empty-state">
                        <p>{bookingError}</p>

                        <button onClick={loadBookings}>
                            Try again
                        </button>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="host-empty-state">
                        <h3>No guest bookings yet.</h3>

                        <p>
                            When someone books one of your properties,
                            their booking will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="host-property-grid">

                        {bookings.map((booking) => {
                            const property = booking.Property || {};
                            const guest = booking.User || {};

                            return (
                                <article
                                    className="host-property-card"
                                    key={booking.id}
                                >

                                    <div className="host-property-info">

                                        <h3>
                                            {property.title || "Property"}
                                        </h3>

                                        <p>
                                            {property.location || "Location unavailable"}
                                        </p>

                                        <hr />

                                        <h4>Guest Details</h4>

                                        <p>
                                            <strong>Name:</strong>{" "}
                                            {guest.name || "Guest"}
                                        </p>

                                        <p>
                                            <strong>Email:</strong>{" "}
                                            {guest.email || "Not available"}
                                        </p>

                                        <hr />

                                        <h4>Booking Details</h4>

                                        <p>
                                            <strong>Check-in:</strong>{" "}
                                            {formatDate(booking.checkIn)}
                                        </p>

                                        <p>
                                            <strong>Check-out:</strong>{" "}
                                            {formatDate(booking.checkout)}
                                        </p>

                                        <p>
                                            <strong>Guests:</strong>{" "}
                                            {booking.guests}
                                        </p>

                                        <p>
                                            <strong>Booking ID:</strong>{" "}
                                            {booking.id}
                                        </p>

                                        <hr />

                                        <strong>
                                            Total Price: ₹
                                            {formatPrice(booking.totalPrice)}
                                        </strong>

                                        <div className="host-property-actions">
                                            <Link
                                                to={`/property/${property.id}`}
                                            >
                                                View property
                                            </Link>
                                        </div>

                                    </div>
                                </article>
                            );
                        })}

                    </div>
                )}

            </section>

            {/* Property Listings */}
            <section className="host-listings-section">

                <div className="host-listings-heading">
                    <h2>Your Listings</h2>

                    <span>
                        {properties.length} properties
                    </span>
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
                                            event.currentTarget.onerror = null;
                                            event.currentTarget.src =
                                                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9";
                                        }}
                                    />

                                    <div className="host-property-info">

                                        <h3>{property.title}</h3>

                                        <p>{property.location}</p>

                                        <strong>
                                            ₹{formatPrice(property.price)}
                                            <span> / night</span>
                                        </strong>

                                        <div className="host-property-actions">

                                            <Link
                                                to={`/property/${property.id}`}
                                            >
                                                View property
                                            </Link>

                                            <button
                                                className="host-delete-button"
                                                onClick={() =>
                                                    handleDelete(property.id)
                                                }
                                                disabled={
                                                    deletingId === property.id
                                                }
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
