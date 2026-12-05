
const Review = require("../models/Review");
const Booking = require("../models/Booking");
const User = require("../models/User");
const Property = require("../models/Property");

// CREATE REVIEW
exports.createReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;

        const propertyId = Number(req.params.propertyId);
        const userId = req.user.id;
        const numericRating = Number(rating);

        if (!Number.isInteger(propertyId) || propertyId < 1) {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5"
            });
        }

        if (typeof comment !== "string" || !comment.trim()) {
            return res.status(400).json({
                message: "Review comment is required"
            });
        }

        const property = await Property.findByPk(propertyId);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        // Check user's booking
        const booking = await Booking.findOne({
            where: {
                userId,
                propertyId
            }
        });

        if (!booking) {
            return res.status(403).json({
                message: "You must book this property before reviewing"
            });
        }

        // Get today's date
        const now = new Date();

        const today = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");

        if (booking.checkout > today) {
            return res.status(403).json({
                message: "You can review after checkout"
            });
        }

        // Prevent duplicate reviews
        const existingReview = await Review.findOne({
            where: {
                userId,
                propertyId
            }
        });

        if (existingReview) {
            return res.status(409).json({
                message: "You have already reviewed this property"
            });
        }

        const review = await Review.create({
            userId,
            propertyId,
            rating: numericRating,
            comment: comment.trim()
        });

        return res.status(201).json({
            message: "Review submitted successfully",
            review
        });

    } catch (error) {
        console.error("Create review error:", error);

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                message: "You have already reviewed this property"
            });
        }

        return res.status(500).json({
            message: "Unable to submit review"
        });
    }
};


// GET PROPERTY REVIEWS
exports.getPropertyReviews = async (req, res) => {
    try {
        const propertyId = Number(req.params.propertyId);

        if (!Number.isInteger(propertyId) || propertyId < 1) {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        const reviews = await Review.findAll({
            where: {
                propertyId
            },
            include: [
                {
                    model: User,
                    attributes: ["id", "name"]
                }
            ],
            order: [["createdAt", "DESC"]]
        });

        return res.status(200).json(reviews);

    } catch (error) {
        console.error("Get reviews error:", error);

        return res.status(500).json({
            message: "Unable to fetch reviews"
        });
    }
};
