const Booking = require("../models/Booking");
const Property = require("../models/Property");




const { Op } = require("sequelize");

exports.createBooking = async (req, res) => {
    try {
        const property = await Property.findByPk(req.params.propertyId);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        const { checkIn, checkOut } = req.body;
        const guests = Number(req.body.guests);

        if (!checkIn || !checkOut) {
            return res.status(400).json({
                message: "Check-in and check-out dates are required"
            });
        }

        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(checkIn) || !datePattern.test(checkOut)) {
            return res.status(400).json({
                message: "Dates must be in YYYY-MM-DD format"
            });
        }

        const startDate = new Date(`${checkIn}T00:00:00Z`);
        const endDate = new Date(`${checkOut}T00:00:00Z`);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            startDate.toISOString().slice(0, 10) !== checkIn ||
            endDate.toISOString().slice(0, 10) !== checkOut ||
            endDate <= startDate
        ) {
            return res.status(400).json({
                message: "Invalid check-in or check-out dates"
            });
        }

        if (!Number.isInteger(guests) || guests < 1) {
            return res.status(400).json({
                message: "Guests must be a positive integer"
            });
        }

        // Check for overlapping bookings.
        const existingBooking = await Booking.findOne({
            where: {
                propertyId: property.id,
                checkIn: {
                    [Op.lt]: checkOut
                },
                checkout: {
                    [Op.gt]: checkIn
                }
            }
        });

        if (existingBooking) {
            return res.status(409).json({
                message: "This property is already booked for these dates"
            });
        }

        // Calculate number of nights.
        const nights = Math.round(
            (endDate - startDate) / (1000 * 60 * 60 * 24)
        );

        const totalPrice = Number(property.price) * nights;

        const booking = await Booking.create({
            userId: req.user.id,
            propertyId: property.id,
            checkIn,
            checkout: checkOut,
            guests,
            totalPrice
        });

        return res.status(201).json({
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        console.error("Booking error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};



exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            where: {
                userId: req.user.id
            },
            include: [
                {
                    model: Property
                }
            ]
        })
        return res.status(200).json(bookings);
    }

    catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            where: {
                id: req.params.bookingId,
                userId: req.user.id
            }
        });

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        await booking.destroy();

        return res.status(200).json({
            message: "Booking cancelled successfully"
        });
    }

    catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.getHostBookings = async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            include: [
                {
                    model: Property,
                    where: {
                        userId: req.user.id
                    },
                    required: true
                },
                {
                    model: require("../models/User"),
                    attributes: {
                        exclude: ["password"]
                    },
                    required: false
                }
            ],
            order: [["createdAt", "DESC"]]
        });

        return res.status(200).json(bookings);

    } catch (error) {
        console.error("Host bookings error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};