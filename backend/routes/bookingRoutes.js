const express = require("express");
const router = express.Router();

const bookingController = require("../Controllers/bookingController");
// const authMiddleware = require("../middleware/authMiddleware");
const verifyToken = require("../middleware/authMiddleware");

router.post(
    "/:propertyId",
    verifyToken,
    bookingController.createBooking
);

router.get(
    "/my-bookings",
    verifyToken,
    bookingController.getMyBookings
);

router.get(
    "/host-bookings",
    verifyToken,
    bookingController.getHostBookings
);

router.delete(
    "/:bookingId",
    verifyToken,
    bookingController.cancelBooking
);

module.exports = router;