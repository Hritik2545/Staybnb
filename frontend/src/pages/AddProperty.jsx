
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createProperty } from "../api";
import "../App.css";

function AddProperty() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        location: "",
        price: "",
        latitude: "",
        longitude: "",
    });

    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Clean up preview URLs when images change or component unmounts
    useEffect(() => {
        return () => {
            images.forEach((image) => URL.revokeObjectURL(image.preview));
        };
    }, [images]);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    }

    function handleImageChange(event) {
        const selectedFiles = Array.from(event.target.files);
        setError("");

        if (images.length + selectedFiles.length > 10) {
            setError("You can upload a maximum of 10 images.");
            event.target.value = "";
            return;
        }

        const invalidFile = selectedFiles.find(
            (file) =>
                !file.type.startsWith("image/") ||
                file.size > 5 * 1024 * 1024
        );

        if (invalidFile) {
            setError(
                "Please select image files only. Each image must be under 5 MB."
            );
            event.target.value = "";
            return;
        }

        const newImages = selectedFiles.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        setImages((current) => [...current, ...newImages]);

        // Allows selecting the same file again later
        event.target.value = "";
    }

    function removeImage(indexToRemove) {
        setImages((current) =>
            current.filter((_, index) => index !== indexToRemove)
        );
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        if (Number(formData.price) <= 0) {
            setError("Please enter a valid price.");
            return;
        }

        // Coordinates must either both be entered or both be empty
        const hasLatitude = formData.latitude.trim() !== "";
        const hasLongitude = formData.longitude.trim() !== "";

        if (hasLatitude !== hasLongitude) {
            setError("Please enter both latitude and longitude.");
            return;
        }

        if (hasLatitude && hasLongitude) {
            const latitude = Number(formData.latitude);
            const longitude = Number(formData.longitude);

            if (
                !Number.isFinite(latitude) ||
                latitude < -90 ||
                latitude > 90
            ) {
                setError("Please enter a valid latitude (-90 to 90).");
                return;
            }

            if (
                !Number.isFinite(longitude) ||
                longitude < -180 ||
                longitude > 180
            ) {
                setError("Please enter a valid longitude (-180 to 180).");
                return;
            }
        }

        if (images.length === 0) {
            setError("Please upload at least one property image.");
            return;
        }

        try {
            setLoading(true);

            const propertyData = new FormData();

            propertyData.append("title", formData.title.trim());
            propertyData.append("description", formData.description.trim());
            propertyData.append("location", formData.location.trim());
            propertyData.append("price", Number(formData.price));

            // Add coordinates only when both are provided
            if (hasLatitude && hasLongitude) {
                propertyData.append("latitude", Number(formData.latitude));
                propertyData.append("longitude", Number(formData.longitude));
            }

            images.forEach((image) => {
                propertyData.append("images", image.file);
            });

            await createProperty(propertyData, token);

            alert("Property added successfully!");

            navigate("/host");
        } catch (err) {
            setError(err.message || "Unable to create property.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="add-property-page">
            <div className="add-property-container">

                <Link to="/host" className="back-link">
                    ← Back to Host Dashboard
                </Link>

                <h1>Add a new property</h1>
                <p>Share your space with guests on Staybnb.</p>

                <form onSubmit={handleSubmit} className="add-property-form">

                    <div className="add-property-field">
                        <label htmlFor="title">Property title</label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            placeholder="Example: Beautiful sea-view apartment"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="add-property-field">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            placeholder="Describe your property..."
                            value={formData.description}
                            onChange={handleChange}
                            rows="5"
                            required
                        />
                    </div>

                    <div className="add-property-field">
                        <label htmlFor="location">Location</label>
                        <input
                            id="location"
                            name="location"
                            type="text"
                            placeholder="Example: Mumbai, India"
                            value={formData.location}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="add-property-field">
                        <label htmlFor="price">Price per night (₹)</label>
                        <input
                            id="price"
                            name="price"
                            type="number"
                            min="1"
                            placeholder="6000"
                            value={formData.price}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Map coordinates */}
                    <div className="add-property-field">
                        <label htmlFor="latitude">Latitude (Optional)</label>
                        <input
                            id="latitude"
                            name="latitude"
                            type="number"
                            step="any"
                            min="-90"
                            max="90"
                            placeholder="Example: 19.0760"
                            value={formData.latitude}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="add-property-field">
                        <label htmlFor="longitude">Longitude (Optional)</label>
                        <input
                            id="longitude"
                            name="longitude"
                            type="number"
                            step="any"
                            min="-180"
                            max="180"
                            placeholder="Example: 72.8777"
                            value={formData.longitude}
                            onChange={handleChange}
                        />

                        <p>
                            Enter both coordinates to display your property
                            on the map. You can find coordinates by selecting
                            a location in Google Maps.
                        </p>
                    </div>

                    <div className="add-property-field">
                        <label htmlFor="images">
                            Property Photos (Maximum 10)
                        </label>

                        <input
                            id="images"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageChange}
                        />

                        <p>
                            Select up to 10 images. Each image must be under
                            5 MB. The first image will be your cover photo.
                        </p>
                    </div>

                    {images.length > 0 && (
                        <div className="property-image-previews">
                            {images.map((image, index) => (
                                <div
                                    className="property-preview-item"
                                    key={`${image.file.name}-${index}`}
                                >
                                    <img
                                        src={image.preview}
                                        alt={`Property preview ${index + 1}`}
                                    />

                                    {index === 0 && (
                                        <span>Cover Photo</span>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => removeImage(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {error && (
                        <p className="add-property-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="add-property-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Uploading property..."
                            : "Publish property"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default AddProperty;
