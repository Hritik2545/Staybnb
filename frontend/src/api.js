
const API_BASE_URL = "https://staybnb-cg0s.onrender.com/api";

export async function fetchProperties() {
    const response = await fetch(`${API_BASE_URL}/properties`);

    if (!response.ok) {
        throw new Error(`Failed to fetch properties (${response.status})`);
    }

    return response.json();
}

// Get user's favorites
export async function fetchFavorites(token) {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch favorites (${response.status})`);
    }

    return response.json();
}

// Add property to favorites
export async function addFavorite(propertyId, token) {
    const response = await fetch(`${API_BASE_URL}/favorites/${propertyId}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to add favorite (${response.status})`);
    }

    return response.json();
}

// Remove property from favorites
export async function removeFavorite(propertyId, token) {
    const response = await fetch(`${API_BASE_URL}/favorites/${propertyId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to remove favorite (${response.status})`);
    }

    return response.json();
}



// Register user
export async function registerUser(userData) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Registration failed");
    }

    return data;
}

// Login user
export async function loginUser(credentials) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(credentials)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed");
    }

    return data;
}

// Get logged-in user's profile
export async function fetchProfile(token) {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch profile");
    }

    return data;
}

// Get a single property by ID
export async function fetchPropertyById(id) {
    const response = await fetch(`${API_BASE_URL}/properties/${id}`);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch property");
    }

    return data;
}


// Create a booking
export async function createBooking(propertyId, bookingData, token) {
    const response = await fetch(
        `${API_BASE_URL}/bookings/${propertyId}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(bookingData)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Booking failed");
    }

    return data;
}

// Get user's bookings


export async function fetchMyBookings(token) {
    const response = await fetch(
        `${API_BASE_URL}/bookings/my-bookings`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to fetch your bookings"
        );
    }

    return data;
}

// Get bookings made by guests for the logged-in host's properties
export async function fetchHostBookings(token) {
    const response = await fetch(
        `${API_BASE_URL}/bookings/host-bookings`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to fetch guest bookings"
        );
    }

    return data;
}



// Cancel a booking
export async function cancelBooking(bookingId, token) {
    const response = await fetch(
        `${API_BASE_URL}/bookings/${bookingId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to cancel booking");
    }

    return data;
}

// Fetch My Properties

export async function fetchMyProperties(token) {
    const response = await fetch(
        `${API_BASE_URL}/properties/my-properties`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to fetch your properties"
        );
    }

    return data;
}



// Create Property with Multiple Images
export async function createProperty(propertyData, token) {
    const response = await fetch(`${API_BASE_URL}/properties`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: propertyData,
    });

    const responseText = await response.text();

    let data;

    try {
        data = JSON.parse(responseText);
    } catch {
        throw new Error(
            `Server returned a non-JSON response. Status: ${response.status}. Response: ${responseText.slice(0, 300)}`
        );
    }

    if (!response.ok) {
        throw new Error(data.message || "Unable to create property");
    }

    return data;
}



// Delete Property
export async function deleteProperty(propertyId, token) {
    const response = await fetch(
        `${API_BASE_URL}/properties/${propertyId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to delete property");
    }

    return data;
}


// =====================================
// REVIEWS
// =====================================

// Fetch all reviews for a property
export async function fetchPropertyReviews(propertyId) {
    const response = await fetch(
        `${API_BASE_URL}/reviews/${propertyId}`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch reviews");
    }

    return data;
}

// Submit a review for a property
export async function createReview(propertyId, reviewData, token) {
    const response = await fetch(
        `${API_BASE_URL}/reviews/${propertyId}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(reviewData)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to submit review");
    }

    return data;
}
