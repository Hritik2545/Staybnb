
import { Link, useLocation } from "react-router-dom";
import "../App.css";

const BACKEND_URL = "https://staybnb-cg0s.onrender.com";

function getImageUrl(property) {
    if (!property) {
        return "https://placehold.co/600x400?text=No+Image";
    }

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

    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image;
    }

    return `${BACKEND_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

function BookingConfirmation() {
    const location = useLocation();

    const confirmation = location.state;
    const booking = confirmation?.booking;
    const property = confirmation?.property || booking?.Property || {};

    if (!confirmation) {
        return (
            <div className="booking-confirmation-page">
                <div className="confirmation-card">
                    <h2>No booking confirmation found</h2>

                    <p>
                        Please check your bookings to see your reservation.
                    </p>

                    <Link
                        to="/my-bookings"
                        className="confirmation-button"
                    >
                        My Bookings
                    </Link>
                </div>
            </div>
        );
    }

    const checkIn = confirmation.checkIn || booking?.checkIn;

    const checkOut =
        confirmation.checkOut ||
        booking?.checkout ||
        booking?.checkOut;

    const guests = confirmation.guests || booking?.guests;

    const totalPrice =
        booking?.totalPrice ?? confirmation.totalPrice ?? 0;

    const bookingId = booking?.id;

    const image = getImageUrl(property);

    return (
        <div className="booking-confirmation-page">
            <div className="confirmation-card">
                <div className="confirmation-success-icon">✓</div>

                <h1>Booking Confirmed!</h1>

                <p className="confirmation-subtitle">
                    Your reservation has been successfully created.
                </p>

                {bookingId && (
                    <p className="confirmation-booking-id">
                        Booking ID: <strong>#{bookingId}</strong>
                    </p>
                )}

                <div className="confirmation-property">
                    <img
                        src={image}
                        alt={property.title || "Booked property"}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                                "https://placehold.co/600x400?text=Image+Not+Available";
                        }}
                    />

                    <div>
                        <h2>{property.title || "Your booked stay"}</h2>

                        <p>
                            {property.location || "Location unavailable"}
                        </p>
                    </div>
                </div>

                <div className="confirmation-details">
                    <div>
                        <span>Check-in</span>
                        <strong>{checkIn || "N/A"}</strong>
                    </div>

                    <div>
                        <span>Check-out</span>
                        <strong>{checkOut || "N/A"}</strong>
                    </div>

                    <div>
                        <span>Guests</span>
                        <strong>{guests || "N/A"}</strong>
                    </div>

                    <div>
                        <span>Total amount</span>
                        <strong>
                            ₹{Number(totalPrice).toLocaleString("en-IN")}
                        </strong>
                    </div>
                </div>

                <div className="confirmation-actions">
                    <Link
                        to="/my-bookings"
                        className="confirmation-button"
                    >
                        View My Bookings
                    </Link>

                    <Link to="/" className="confirmation-home-link">
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default BookingConfirmation;
