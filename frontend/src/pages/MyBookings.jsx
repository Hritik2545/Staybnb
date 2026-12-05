
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    fetchMyBookings,
    cancelBooking,
    createReview,
    fetchPropertyReviews
} from "../api";
import "../App.css";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=900&q=80";

const BACKEND_URL = "http://localhost:8000";

function getPropertyImage(property) {
    const rawImage = property.image || property.imageUrl;

    if (!rawImage) {
        return FALLBACK_IMAGE;
    }

    // Already an absolute URL
    if (rawImage.startsWith("http://") || rawImage.startsWith("https://")) {
        return rawImage;
    }

    // Uploaded images stored in the backend
    if (rawImage.startsWith("/")) {
        return `${BACKEND_URL}${rawImage}`;
    }

    return `${BACKEND_URL}/${rawImage}`;
}

function MyBookings() {
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelLoading, setCancelLoading] = useState(null);

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState("");
    const [reviewedProperties, setReviewedProperties] = useState([]);

    async function loadBookings() {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await fetchMyBookings(token);
            const userBookings = Array.isArray(data) ? data : [];

            setBookings(userBookings);

            const propertyIds = [
                ...new Set(
                    userBookings.map((booking) => {
                        const property =
                            booking.Property || booking.property || {};

                        return property.id || booking.propertyId;
                    }).filter(Boolean)
                )
            ];

            const results = await Promise.all(
                propertyIds.map(async (id) => {
                    try {
                        const reviews = await fetchPropertyReviews(id);

                        return {
                            propertyId: id,
                            reviewed: reviews.some(
                                (review) =>
                                    Number(review.userId) ===
                                    Number(localStorage.getItem("userId"))
                            )
                        };
                    } catch {
                        return {
                            propertyId: id,
                            reviewed: false
                        };
                    }
                })
            );

            setReviewedProperties(
                results
                    .filter((result) => result.reviewed)
                    .map((result) => Number(result.propertyId))
            );

        } catch (err) {
            setError(err.message || "Unable to load your bookings.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadBookings();
    }, []);

    async function handleCancel(bookingId) {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) return;

        const token = localStorage.getItem("token");

        try {
            setCancelLoading(bookingId);

            await cancelBooking(bookingId, token);

            setBookings((current) =>
                current.filter((booking) => booking.id !== bookingId)
            );
        } catch (err) {
            alert(err.message || "Unable to cancel booking.");
        } finally {
            setCancelLoading(null);
        }
    }

    function isCheckoutCompleted(checkout) {
        if (!checkout) return false;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const checkoutDate = new Date(`${checkout}T00:00:00`);

        return checkoutDate <= today;
    }

    async function handleSubmitReview() {
        if (!selectedBooking || rating < 1 || !comment.trim()) {
            setReviewError("Please select a rating and write a review.");
            return;
        }

        const token = localStorage.getItem("token");

        const property =
            selectedBooking.Property || selectedBooking.property || {};

        const propertyId =
            property.id || selectedBooking.propertyId;

        try {
            setReviewLoading(true);
            setReviewError("");

            await createReview(
                propertyId,
                {
                    rating,
                    comment: comment.trim()
                },
                token
            );

            setReviewedProperties((current) => [
                ...current,
                Number(propertyId)
            ]);

            setSelectedBooking(null);
            setRating(0);
            setComment("");

            alert("Your review has been submitted successfully!");

        } catch (err) {
            setReviewError(
                err.message || "Unable to submit review."
            );
        } finally {
            setReviewLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="my-bookings-page">
                <p>Loading your bookings...</p>
            </div>
        );
    }

    return (
        <div className="my-bookings-page">

            <header className="my-bookings-header">
                <Link to="/" className="back-link">
                    ← Back to stays
                </Link>

                <h1>My Bookings</h1>
                <p>Manage your upcoming and completed stays.</p>
            </header>

            <main className="my-bookings-content">

                {error ? (
                    <div className="booking-empty-state">
                        <p>{error}</p>
                        <button onClick={loadBookings}>
                            Try again
                        </button>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="booking-empty-state">
                        <h2>No bookings yet</h2>

                        <p>
                            You haven't booked any stays. Explore properties
                            and reserve your next getaway!
                        </p>

                        <Link to="/" className="browse-stays-button">
                            Explore stays
                        </Link>
                    </div>
                ) : (
                    <div className="my-bookings-list">

                        {bookings.map((booking) => {
                            const property =
                                booking.Property || booking.property || {};

                            const propertyId =
                                property.id || booking.propertyId;

                            const image = getPropertyImage(property);

                            const checkout =
                                booking.checkout || booking.checkOut;

                            const completed =
                                isCheckoutCompleted(checkout);

                            const alreadyReviewed =
                                reviewedProperties.includes(
                                    Number(propertyId)
                                );

                            return (
                                <article
                                    className="my-booking-card"
                                    key={booking.id}
                                >

                                    <img
                                        className="my-booking-image"
                                        src={image}
                                        alt={
                                            property.title ||
                                            "Booked property"
                                        }
                                        onError={(event) => {
                                            if (
                                                event.currentTarget.src !==
                                                FALLBACK_IMAGE
                                            ) {
                                                event.currentTarget.src =
                                                    FALLBACK_IMAGE;
                                            }
                                        }}
                                    />

                                    <div className="my-booking-details">

                                        <h2>
                                            {property.title ||
                                                "Your booked property"}
                                        </h2>

                                        <p className="my-booking-location">
                                            {property.location ||
                                                "Location unavailable"}
                                        </p>

                                        <div className="my-booking-info">

                                            <p>
                                                <strong>Check-in:</strong>{" "}
                                                {booking.checkIn || "N/A"}
                                            </p>

                                            <p>
                                                <strong>Check-out:</strong>{" "}
                                                {checkout || "N/A"}
                                            </p>

                                            <p>
                                                <strong>Guests:</strong>{" "}
                                                {booking.guests}
                                            </p>

                                            <p>
                                                <strong>Total price:</strong>{" "}
                                                ₹{Number(
                                                    booking.totalPrice || 0
                                                ).toLocaleString("en-IN")}
                                            </p>

                                        </div>

                                        {completed && (
                                            alreadyReviewed ? (
                                                <p className="review-submitted-message">
                                                    ✓ Review submitted
                                                </p>
                                            ) : (
                                                <button
                                                    className="write-review-button"
                                                    onClick={() => {
                                                        setSelectedBooking(booking);
                                                        setRating(0);
                                                        setComment("");
                                                        setReviewError("");
                                                    }}
                                                >
                                                    ★ Write a Review
                                                </button>
                                            )
                                        )}

                                        <button
                                            className="cancel-booking-button"
                                            onClick={() =>
                                                handleCancel(booking.id)
                                            }
                                            disabled={
                                                cancelLoading === booking.id
                                            }
                                        >
                                            {cancelLoading === booking.id
                                                ? "Cancelling..."
                                                : "Cancel booking"}
                                        </button>

                                    </div>
                                </article>
                            );
                        })}

                    </div>
                )}

            </main>

            {selectedBooking && (
                <div
                    className="review-modal-overlay"
                    onClick={() => {
                        if (!reviewLoading) {
                            setSelectedBooking(null);
                        }
                    }}
                >

                    <div
                        className="review-modal"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <button
                            className="review-modal-close"
                            onClick={() => setSelectedBooking(null)}
                            disabled={reviewLoading}
                        >
                            ×
                        </button>

                        <h2>Write your review</h2>

                        <p>
                            Share your experience at{" "}
                            <strong>
                                {(selectedBooking.Property ||
                                    selectedBooking.property || {}).title ||
                                    "this property"}
                            </strong>
                        </p>

                        <h3>How was your stay?</h3>

                        <div className="review-star-selector">

                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    type="button"
                                    key={star}
                                    className={
                                        star <= rating
                                            ? "review-star active"
                                            : "review-star"
                                    }
                                    onClick={() => setRating(star)}
                                    disabled={reviewLoading}
                                    aria-label={`${star} star rating`}
                                >
                                    ★
                                </button>
                            ))}

                        </div>

                        <label htmlFor="review-comment">
                            Your experience
                        </label>

                        <textarea
                            id="review-comment"
                            value={comment}
                            onChange={(event) =>
                                setComment(event.target.value)
                            }
                            placeholder="Tell others about your stay..."
                            rows="5"
                            disabled={reviewLoading}
                        />

                        {reviewError && (
                            <p className="review-error">
                                {reviewError}
                            </p>
                        )}

                        <button
                            className="submit-review-button"
                            onClick={handleSubmitReview}
                            disabled={reviewLoading}
                        >
                            {reviewLoading
                                ? "Submitting..."
                                : "Submit Review"}
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default MyBookings;
