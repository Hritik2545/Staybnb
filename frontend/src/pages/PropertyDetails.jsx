
import { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { fetchPropertyById, createBooking } from "../api";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "../App.css";

const BACKEND_URL = "https://staybnb-cg0s.onrender.com";

// Get today's date in local YYYY-MM-DD format
function getTodayDate() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}

// Convert uploaded image path into a usable URL
function getImageUrl(imagePath) {
    if (!imagePath) return "";

    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }

    return `${BACKEND_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

function PropertyDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    // =====================================
    // PROPERTY STATES
    // =====================================

    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeImage, setActiveImage] = useState(0);

    // Mobile swipe support
    const touchStartX = useRef(0);
    const touchStartY = useRef(0);

    // =====================================
    // BOOKING STATES
    // =====================================

    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [guests, setGuests] = useState(1);

    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingMessage, setBookingMessage] = useState("");
    const [bookingError, setBookingError] = useState("");

    // =====================================
    // REVIEW STATES
    // =====================================

    const [reviews, setReviews] = useState([]);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState("");

    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewsLoading, setReviewsLoading] = useState(true);

    const [reviewMessage, setReviewMessage] = useState("");
    const [reviewError, setReviewError] = useState("");

    const [canReview, setCanReview] = useState(false);
    const [hasReviewed, setHasReviewed] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState(
        Boolean(localStorage.getItem("token"))
    );

    // =====================================
    // FETCH PROPERTY DETAILS
    // =====================================

    useEffect(() => {
        let isMounted = true;

        async function loadProperty() {
            try {
                setLoading(true);
                setError("");

                const data = await fetchPropertyById(id);

                if (isMounted) {
                    setProperty(data);
                    setActiveImage(0);
                }

            } catch (err) {
                if (isMounted) {
                    setError(
                        err.message || "Unable to load property details."
                    );
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadProperty();

        return () => {
            isMounted = false;
        };
    }, [id]);

    // =====================================
    // FETCH REVIEWS AND BOOKINGS
    // =====================================

    useEffect(() => {
        let isMounted = true;

        async function loadReviews() {
            try {
                setReviewsLoading(true);
                setReviewError("");

                // Fetch public property reviews
                const reviewResponse = await fetch(
                    `${BACKEND_URL}/api/reviews/${id}`
                );

                if (!reviewResponse.ok) {
                    throw new Error("Unable to load property reviews.");
                }

                const reviewData = await reviewResponse.json();
                const allReviews = Array.isArray(reviewData) ? reviewData : [];

                if (isMounted) {
                    setReviews(allReviews);
                }

                // Check whether the logged-in user has already reviewed
                const currentUserId = Number(localStorage.getItem("userId"));
                const alreadyReviewed = currentUserId
                    ? allReviews.some(
                        (review) => Number(review.userId) === currentUserId
                    )
                    : false;

                if (isMounted) {
                    setHasReviewed(alreadyReviewed);
                }

                // Check login status
                const token = localStorage.getItem("token");

                if (!token) {
                    if (isMounted) {
                        setIsLoggedIn(false);
                        setCanReview(false);
                        setHasReviewed(false);
                    }
                    return;
                }

                if (isMounted) {
                    setIsLoggedIn(true);
                }

                // Fetch user's bookings
                const bookingResponse = await fetch(
                    `${BACKEND_URL}/api/bookings/my-bookings`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!bookingResponse.ok) {
                    throw new Error(
                        "Unable to verify your booking history."
                    );
                }

                const bookingData = await bookingResponse.json();

                const today = getTodayDate();

                // Check whether the user completed a stay
                const completedBooking = Array.isArray(bookingData) &&
                    bookingData.some((booking) => {
                        const bookingPropertyId =
                            booking.propertyId ??
                            booking.Property?.id;

                        return (
                            Number(bookingPropertyId) === Number(id) &&
                            booking.checkout <= today
                        );
                    });

                if (isMounted) {
                    setCanReview(completedBooking);
                }

            } catch (err) {
                console.error("Review loading error:", err);

                if (isMounted) {
                    setReviewError(err.message);
                }

            } finally {
                if (isMounted) {
                    setReviewsLoading(false);
                }
            }
        }

        loadReviews();

        return () => {
            isMounted = false;
        };
    }, [id]);

    // =====================================
    // PROPERTY GALLERY
    // =====================================

    const galleryImages = property
        ? (() => {
            const uploadedImages = [...(property.images || [])].sort(
                (a, b) => Number(b.isCover) - Number(a.isCover)
            );

            if (uploadedImages.length > 0) {
                return uploadedImages.map((image) =>
                    getImageUrl(image.imageUrl)
                );
            }

            const fallbackImage = property.image || property.imageUrl;

            return fallbackImage
                ? [getImageUrl(fallbackImage)]
                : [
                    "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80"
                ];
        })()
        : [];

    // Previous image
    function showPreviousImage() {
        setActiveImage((current) =>
            current === 0
                ? galleryImages.length - 1
                : current - 1
        );
    }

    // Next image
    function showNextImage() {
        setActiveImage((current) =>
            current === galleryImages.length - 1
                ? 0
                : current + 1
        );
    }

    // Mobile touch start
    function handleTouchStart(event) {
        touchStartX.current = event.touches[0].clientX;
        touchStartY.current = event.touches[0].clientY;
    }

    // Mobile touch end
    function handleTouchEnd(event) {
        if (galleryImages.length <= 1) return;

        const touchEndX = event.changedTouches[0].clientX;
        const touchEndY = event.changedTouches[0].clientY;

        const differenceX = touchStartX.current - touchEndX;
        const differenceY = touchStartY.current - touchEndY;

        if (
            Math.abs(differenceX) < 40 ||
            Math.abs(differenceX) < Math.abs(differenceY)
        ) {
            return;
        }

        if (differenceX > 0) {
            showNextImage();
        } else {
            showPreviousImage();
        }
    }

    // =====================================
    // BOOKING CALCULATIONS
    // =====================================

    const nights =
        checkIn && checkOut
            ? Math.round(
                (
                    Date.parse(checkOut + "T00:00:00Z") -
                    Date.parse(checkIn + "T00:00:00Z")
                ) / 86400000
            )
            : 0;

    const pricePerNight = Number(property?.price) || 0;

    const totalPrice =
        nights > 0 ? nights * pricePerNight : 0;

    // =====================================
    // MAP COORDINATES
    // =====================================

    const latitude = Number(property?.latitude);
    const longitude = Number(property?.longitude);

    const hasValidCoordinates =
        property?.latitude !== null &&
        property?.latitude !== undefined &&
        property?.latitude !== "" &&
        property?.longitude !== null &&
        property?.longitude !== undefined &&
        property?.longitude !== "" &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180;

    // =====================================
    // CREATE BOOKING
    // =====================================

    async function handleBooking(event) {
        event.preventDefault();

        setBookingMessage("");
        setBookingError("");

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        if (!checkIn || !checkOut) {
            setBookingError(
                "Please select check-in and check-out dates."
            );
            return;
        }

        if (nights <= 0) {
            setBookingError(
                "Check-out must be after check-in."
            );
            return;
        }

        if (Number(guests) < 1) {
            setBookingError(
                "Please select at least one guest."
            );
            return;
        }

        try {
            setBookingLoading(true);

            const result = await createBooking(
                property.id,
                {
                    checkIn,
                    checkOut,
                    guests: Number(guests)
                },
                token
            );

            navigate("/booking-confirmation", {
                state: {
                    booking: result.booking || result,
                    property: property,
                    checkIn: checkIn,
                    checkOut: checkOut,
                    guests: Number(guests),
                    totalPrice: totalPrice
                }
            });

        } catch (err) {
            setBookingError(
                err.message || "Booking failed. Please try again."
            );

        } finally {
            setBookingLoading(false);
        }
    }

    // =====================================
    // SUBMIT REVIEW
    // =====================================

    async function handleReviewSubmit(event) {
        event.preventDefault();

        setReviewMessage("");
        setReviewError("");

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        if (!reviewComment.trim()) {
            setReviewError("Please write a review.");
            return;
        }

        try {
            setReviewLoading(true);

            const response = await fetch(
                `${BACKEND_URL}/api/reviews/${id}`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        rating: reviewRating,
                        comment: reviewComment.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to submit review."
                );
            }

            setReviewMessage(
                "Your review was submitted successfully!"
            );

            setReviewComment("");
            setReviewRating(5);
            setCanReview(false);
            setHasReviewed(true);

            // Refresh reviews after submission
            const reviewResponse = await fetch(
                `${BACKEND_URL}/api/reviews/${id}`
            );

            if (reviewResponse.ok) {
                const updatedReviews = await reviewResponse.json();

                setReviews(
                    Array.isArray(updatedReviews)
                        ? updatedReviews
                        : []
                );
            }

        } catch (err) {
            setReviewError(err.message);

        } finally {
            setReviewLoading(false);
        }
    }

    // =====================================
    // REVIEW AVERAGE
    // =====================================

    const averageRating = reviews.length > 0
        ? (
            reviews.reduce(
                (sum, review) => sum + Number(review.rating),
                0
            ) / reviews.length
        ).toFixed(1)
        : null;

    // =====================================
    // LOADING STATE
    // =====================================

    if (loading) {
        return (
            <div className="property-details-page">
                <p>Loading property details...</p>
            </div>
        );
    }

    // =====================================
    // ERROR STATE
    // =====================================

    if (error || !property) {
        return (
            <div className="property-details-page">
                <p>{error || "Property not found."}</p>
                <Link to="/">← Back to home</Link>
            </div>
        );
    }

    // =====================================
    // MAIN JSX
    // =====================================

    return (
        <div className="property-details-page">

            {/* HEADER */}
            <header className="property-details-header">

                <Link to="/" className="back-link">
                    ← Back to stays
                </Link>

                <h1>
                    {property.title || "Beautiful place to stay"}
                </h1>

                <p>
                    {property.location || "Location unavailable"}
                </p>

            </header>

            <main className="property-details-content">

                {/* PROPERTY PHOTO GALLERY */}
                <section className="property-gallery">

                    <div
                        className="property-main-image"
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                        onTouchCancel={() => {
                            touchStartX.current = 0;
                            touchStartY.current = 0;
                        }}
                        style={{ touchAction: "pan-y" }}
                    >

                        <img
                            src={galleryImages[activeImage]}
                            alt={`${property.title || "Property"} - Photo ${activeImage + 1}`}
                            draggable="false"
                        />

                        {galleryImages.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    className="gallery-arrow gallery-prev"
                                    onClick={showPreviousImage}
                                    aria-label="Previous photo"
                                >
                                    &#10094;
                                </button>

                                <button
                                    type="button"
                                    className="gallery-arrow gallery-next"
                                    onClick={showNextImage}
                                    aria-label="Next photo"
                                >
                                    &#10095;
                                </button>

                                <span className="gallery-counter">
                                    {activeImage + 1} / {galleryImages.length}
                                </span>
                            </>
                        )}

                    </div>

                    {/* IMAGE THUMBNAILS */}
                    {galleryImages.length > 1 && (
                        <div className="property-gallery-thumbnails">

                            {galleryImages.map((image, index) => (
                                <button
                                    type="button"
                                    key={`${image}-${index}`}
                                    className={`gallery-thumbnail ${
                                        activeImage === index ? "active" : ""
                                    }`}
                                    onClick={() => setActiveImage(index)}
                                    aria-label={`View photo ${index + 1}`}
                                >
                                    <img
                                        src={image}
                                        alt={`Property thumbnail ${index + 1}`}
                                    />
                                </button>
                            ))}

                        </div>
                    )}

                </section>

                {/* PROPERTY DESCRIPTION */}
                <section className="property-description">

                    <h2>About this place</h2>

                    <p>
                        {property.description ||
                            "Enjoy a comfortable stay at this beautiful property."}
                    </p>

                </section>

                {/* PROPERTY LOCATION MAP */}
                <section className="property-map-section">

                    <h2>Where you'll be</h2>

                    <p>{property.location}</p>

                    {hasValidCoordinates ? (

                        <div className="property-map-container">

                            <MapContainer
                                key={property.id}
                                center={[latitude, longitude]}
                                zoom={13}
                                scrollWheelZoom={false}
                                className="property-leaflet-map"
                            >

                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />

                                <Marker
                                    position={[latitude, longitude]}
                                >
                                    <Popup>
                                        <strong>{property.title}</strong>
                                        <br />
                                        {property.location}
                                    </Popup>
                                </Marker>

                            </MapContainer>

                        </div>

                    ) : (

                        <p className="map-unavailable">
                            Map location is not available for this property yet.
                        </p>

                    )}

                </section>

                {/* PRICE INFORMATION */}
                <section className="property-booking-info">

                    <h2>Price per night</h2>

                    <p>
                        <strong>
                            ₹{pricePerNight.toLocaleString("en-IN")}
                        </strong>{" "}
                        / night
                    </p>

                </section>

                {/* BOOKING SECTION */}
                <section className="booking-section">

                    <h2>Reserve your stay</h2>

                    <p>
                        Select your dates and number of guests.
                    </p>

                    <form onSubmit={handleBooking}>

                        <div className="booking-date-fields">

                            <div className="booking-field">

                                <label htmlFor="checkIn">
                                    Check-in
                                </label>

                                <input
                                    id="checkIn"
                                    type="date"
                                    value={checkIn}
                                    min={getTodayDate()}
                                    onChange={(event) => {
                                        setCheckIn(event.target.value);
                                        setBookingError("");
                                        setBookingMessage("");
                                    }}
                                    required
                                />

                            </div>

                            <div className="booking-field">

                                <label htmlFor="checkOut">
                                    Check-out
                                </label>

                                <input
                                    id="checkOut"
                                    type="date"
                                    value={checkOut}
                                    min={checkIn || getTodayDate()}
                                    onChange={(event) => {
                                        setCheckOut(event.target.value);
                                        setBookingError("");
                                        setBookingMessage("");
                                    }}
                                    required
                                />

                            </div>

                        </div>

                        {/* GUEST SELECTION */}
                        <div className="booking-field">

                            <label htmlFor="guests">
                                Number of guests
                            </label>

                            <select
                                id="guests"
                                value={guests}
                                onChange={(event) =>
                                    setGuests(event.target.value)
                                }
                            >
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                                    <option key={number} value={number}>
                                        {number} {number === 1 ? "Guest" : "Guests"}
                                    </option>
                                ))}
                            </select>

                        </div>

                        {/* PRICE BREAKDOWN */}
                        <div className="booking-price-breakdown">

                            <p>
                                ₹{pricePerNight.toLocaleString("en-IN")} × {nights}{" "}
                                {nights === 1 ? "night" : "nights"}
                            </p>

                            <h3>
                                Total: ₹{totalPrice.toLocaleString("en-IN")}
                            </h3>

                        </div>

                        {/* BOOKING ERRORS */}
                        {bookingError && (
                            <p className="booking-error">
                                {bookingError}
                            </p>
                        )}

                        {bookingMessage && (
                            <p className="booking-success">
                                {bookingMessage}
                            </p>
                        )}

                        {/* RESERVE BUTTON */}
                        <button
                            type="submit"
                            className="reserve-button"
                            disabled={bookingLoading}
                        >
                            {bookingLoading
                                ? "Processing..."
                                : "Reserve"}
                        </button>

                    </form>

                </section>

                {/* =====================================
                    GUEST REVIEWS SECTION
                ===================================== */}

                <section className="reviews-section">

                    <h2>Guest Reviews</h2>

                    {/* AVERAGE RATING */}
                    <div className="reviews-summary">

                        <h3>
                            {averageRating || "New"}
                        </h3>

                        <div>

                            <div className="review-display-stars">
                                {averageRating
                                    ? "★".repeat(
                                        Math.round(Number(averageRating))
                                    )
                                    : "☆☆☆☆☆"}
                            </div>

                            <p>
                                {reviews.length > 0
                                    ? "Average guest rating"
                                    : "No ratings yet"}
                            </p>

                            <span>
                                {reviews.length}{" "}
                                {reviews.length === 1
                                    ? "review"
                                    : "reviews"}
                            </span>

                        </div>

                    </div>

                    {/* REVIEW FORM */}
                    {isLoggedIn && canReview && !hasReviewed && (

                        <form
                            className="review-form"
                            onSubmit={handleReviewSubmit}
                        >

                            <h3>Write a Review</h3>

                            <label>Your Rating</label>

                            <div className="review-stars">

                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={
                                            star <= reviewRating
                                                ? "star-button active"
                                                : "star-button"
                                        }
                                        onClick={() => setReviewRating(star)}
                                        aria-label={`Rate ${star} out of 5`}
                                    >
                                        ★
                                    </button>
                                ))}

                            </div>

                            <label htmlFor="reviewComment">
                                Your Experience
                            </label>

                            <textarea
                                id="reviewComment"
                                value={reviewComment}
                                onChange={(event) =>
                                    setReviewComment(event.target.value)
                                }
                                placeholder="Share your experience..."
                                rows="4"
                                required
                            />

                            {reviewError && (
                                <p className="review-error">
                                    {reviewError}
                                </p>
                            )}

                            {reviewMessage && (
                                <p className="review-success">
                                    {reviewMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="review-submit-button"
                                disabled={reviewLoading}
                            >
                                {reviewLoading
                                    ? "Submitting..."
                                    : "Submit Review"}
                            </button>

                        </form>

                    )}

                    {/* LOGIN MESSAGE */}
                    {!isLoggedIn && (
                        <p className="review-notice">
                            Please log in and complete a stay to write a review.
                        </p>
                    )}

                    {/* ALREADY REVIEWED MESSAGE */}
                    {isLoggedIn && hasReviewed && (
                        <p className="review-success">
                            ✓ You have already reviewed this property.
                        </p>
                    )}

                    {/* BOOKING ELIGIBILITY MESSAGE */}
                    {isLoggedIn && !canReview && !hasReviewed && !reviewsLoading && (
                        <p className="review-notice">
                            Reviews are available after you complete a stay
                            at this property.
                        </p>
                    )}

                    {/* REVIEW LOADING ERROR */}
                    {reviewError && reviews.length === 0 && (
                        <p className="review-error">
                            {reviewError}
                        </p>
                    )}

                    {/* EXISTING REVIEWS */}
                    <div className="reviews-list">

                        <h3>What guests are saying</h3>

                        {reviewsLoading ? (

                            <p>Loading reviews...</p>

                        ) : reviews.length === 0 ? (

                            <p>
                                No reviews yet. Be the first to review this property!
                            </p>

                        ) : (

                            reviews.map((review) => (

                                <article
                                    className="review-card"
                                    key={review.id}
                                >

                                    <div className="review-card-header">

                                        <strong>
                                            {review.User?.name || "Guest"}
                                        </strong>

                                        <span>
                                            {review.createdAt
                                                ? new Date(
                                                    review.createdAt
                                                ).toLocaleDateString("en-IN")
                                                : ""}
                                        </span>

                                    </div>

                                    <div className="review-display-stars">
                                        {"★".repeat(Number(review.rating))}
                                        {"☆".repeat(
                                            5 - Number(review.rating)
                                        )}
                                    </div>

                                    <p>{review.comment}</p>

                                </article>

                            ))

                        )}

                    </div>

                </section>

            </main>

        </div>
    );
}

export default PropertyDetails;
