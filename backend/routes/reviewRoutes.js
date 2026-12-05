
const express = require("express");
const router = express.Router();

const reviewController = require("../Controllers/reviewController");
const verifyToken = require("../middleware/authMiddleware");

// Get reviews
router.get(
    "/:propertyId",
    reviewController.getPropertyReviews
);

// Submit review
router.post(
    "/:propertyId",
    verifyToken,
    reviewController.createReview
);

module.exports = router;
